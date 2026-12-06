

const express = require("express");
const cors = require("cors");
const path = require("path");


/*
    WEEK 7 - MONGODB INTEGRATION
    Load database configuration securely.
*/
require("dotenv").config({ path: "./config.env" });

// Import the MongoDB client
const { MongoClient } = require("mongodb");

/*
    WEEK 7 - MONGODB INTEGRATION
    Connect SkillSpring to MongoDB Atlas.
*/

// Read the connection string from config.env
const mongoURI = process.env.MONGODB_URI;

// Create a MongoDB client
const client = new MongoClient(mongoURI);


/*
    WEEK 7 - DATABASE CONNECTION
    Connect to MongoDB before starting Express.
*/
async function connectDatabase() {
    try {
        // Connect to MongoDB Atlas
        await client.connect();

        // Verify that the database responds
        await client.db("skillspring").command({ ping: 1 });

        console.log("Connected to MongoDB Atlas successfully!");

        // Start Express only after MongoDB is ready
        const PORT = process.env.PORT || 3000;

        app.listen(PORT, function() {
            console.log("App started on port " + PORT);
        });

    } catch (error) {
        console.error("MongoDB connection failed:", error.message);

        // Stop the application if MongoDB cannot connect
        process.exit(1);
    }
}



// Create the Express application
const app = express();

// Allow the frontend to access the backend
app.use(cors());

/*
    WEEK 5 - TASK 5.5
    Allow Express to read incoming JSON request bodies.
*/
app.use(express.json());

 
/*
    WEEK 5 - TASK 5.3
    Logger middleware records incoming HTTP requests.
*/
app.use(function(request, response, next) {
    console.log("Incoming " + request.method +
                " request to: " + request.url);

    next();
});


/*
    WEEK 5 - TASK 5.4
    Serve lesson images from the backend.
*/

// Locate the folder containing lesson images
const publicPath = path.resolve(__dirname, "staticFiles");

// Serve image files through the /images URL
app.use("/images", express.static(publicPath));

// Return 404 if a requested image does not exist
app.use("/images", function(request, response) {
    response.status(404).send("Image not found!");
});



// Respond to requests with lesson data in JSON format

/*
    WEEK 5 - TASK 5.2
    GET route for SkillSpring lessons.
    Returns lesson data only when /lessons is requested.
*/

/*
    WEEK 7 - MONGODB INTEGRATION
    Retrieve lesson data from MongoDB Atlas.
*/
app.get("/lessons", async function(request, response) {
    try {
        // Select the lessons collection
        const lessonsCollection = client.db("skillspring").collection("lessons");

        // Retrieve all lessons from MongoDB
        const lessons = await lessonsCollection.find({}).toArray();

        // Send lessons to the frontend as JSON
        response.json(lessons);

    } catch (error) {
        console.error("Error fetching lessons:", error.message);

        response.status(500).json({
            message: "Failed to fetch lessons"
        });
    }
});


/*
    CHALLENGE TASK - BACKEND SEARCH

    Search lessons using a single search term.
    MongoDB performs the filtering.
*/
app.get("/search", async function(request, response) {
    try {
        const searchTerm = String(request.query.query || "").trim();

        if (searchTerm === "") {
            return response.status(400).json({
                message: "Please enter a search term"
            });
        }

        // Treat special characters as ordinary search text
        const safeTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const lessonsCollection = client
            .db("skillspring")
            .collection("lessons");

        const lessons = await lessonsCollection.aggregate([
            {
                $match: {
                    $or: [
                        { subject: { $regex: safeTerm, $options: "i" } },
                        { location: { $regex: safeTerm, $options: "i" } },
                        {
                            $expr: {
                                $regexMatch: {
                                    input: { $toString: "$price" },
                                    regex: safeTerm,
                                    options: "i"
                                }
                            }
                        },
                        {
                            $expr: {
                                $regexMatch: {
                                    input: { $toString: "$availability" },
                                    regex: safeTerm,
                                    options: "i"
                                }
                            }
                        }
                    ]
                }
            }
        ]).toArray();

        response.json(lessons);

    } catch (error) {
        console.error("Error searching lessons:", error.message);

        response.status(500).json({
            message: "Failed to search lessons"
        });
    }
});

    

/*
    WEEK 7 - MONGODB INTEGRATION
    Save orders and update availability in one transaction.
*/
app.post("/orders", async function(request, response) {
   const order = request.body;

    // Validate customer details and lesson IDs
    if (
        typeof order?.name !== "string" ||
        !order.name.trim() ||
        typeof order?.phone !== "string" ||
        !order.phone.trim() ||
        !Array.isArray(order?.cart) ||
        order.cart.length === 0 ||
        !order.cart.every(Number.isInteger)
    ) {
        return response.status(400).json({
            message: "Invalid order details"
        });
    }

    const database = client.db("skillspring");
    const lessonsCollection = database.collection("lessons");
    const ordersCollection = database.collection("orders");

    // Count requested spaces for each lesson
    const lessonQuantities = {};

    for (const lessonId of order.cart) {
        lessonQuantities[lessonId] =
            (lessonQuantities[lessonId] || 0) + 1;
    }

    // Start a MongoDB session
    const session = client.startSession();

    try {
        let insertedOrderId;

        // All database changes succeed or fail together
        await session.withTransaction(async function() {

            for (const [id, quantity] of Object.entries(lessonQuantities)) {

                const lessonId = Number(id);

                const lesson = await lessonsCollection.findOne(
                    { id: lessonId },
                    { session }
                );

                if (!lesson) {
                    const error = new Error("Lesson not found: " + lessonId);
                    error.statusCode = 404;
                    throw error;
                }

                // Only reserve if enough spaces remain
                const result = await lessonsCollection.updateOne(
                    {
                        id: lessonId,
                        availability: { $gte: quantity }
                    },
                    {
                        $inc: { availability: -quantity }
                    },
                    { session }
                );

                if (result.modifiedCount !== 1) {
                    const error = new Error(
                        "Not enough spaces available for " + lesson.subject
                    );
                    error.statusCode = 409;
                    throw error;
                }
            }

            // Save the order in the same transaction
            const newOrder = {
                name: order.name.trim(),
                phone: order.phone.trim(),
                cart: order.cart,
                orderDate: new Date()
            };

            const result = await ordersCollection.insertOne(
                newOrder,
                { session }
            );

            insertedOrderId = result.insertedId;
        });

        console.log("Order saved to MongoDB:", insertedOrderId);

        response.status(201).json({
            message: "Order received successfully!",
            orderId: insertedOrderId
        });

    } catch (error) {
        console.error("Checkout transaction failed:", error.message);

        response.status(error.statusCode || 500).json({
            message: error.statusCode
                ? error.message
                : "Failed to complete checkout"
        });

    } finally {
        await session.endSession();
    }
});






/*
    CHALLENGE - ENROLMENT

    Returns the number of spaces purchased
    for a particular lesson.
*/
app.get("/enrolment/:lessonid", async function(request, response) {
    try {
        const lessonId = Number(request.params.lessonid);

        // Validate the lesson ID
        if (!Number.isInteger(lessonId) || lessonId <= 0) {
            return response.status(400).json({
                message: "Invalid lesson ID"
            });
        }

        const database = client.db("skillspring");

        const lessonsCollection = database.collection("lessons");
        const ordersCollection = database.collection("orders");

        // Confirm the lesson exists
        const lesson = await lessonsCollection.findOne({
            id: lessonId
        });

        if (!lesson) {
            return response.status(404).json({
                message: "Lesson not found"
            });
        }

        // Count every occurrence of this lesson in saved orders
        const results = await ordersCollection.aggregate([
            {
                $unwind: "$cart"
            },
            {
                $match: {
                    cart: lessonId
                }
            },
            {
                $count: "enrolment"
            }
        ]).toArray();

        const enrolment = results.length > 0
            ? results[0].enrolment
            : 0;

        response.json({
            lessonId: lessonId,
            subject: lesson.subject,
            enrolment: enrolment
        });

    } catch (error) {
        console.error("Error retrieving enrolment:", error.message);

        response.status(500).json({
            message: "Failed to retrieve enrolment"
        });
    }
});



/*
    CHALLENGE - TEACHERS

    Retrieve all teachers from MongoDB.
*/
app.get("/teachers", async function(request, response) {
    try {
        const teachersCollection = client
            .db("skillspring")
            .collection("teachers");

        // Retrieve all teachers, sorted by teacher ID
        const teachers = await teachersCollection
            .find({})
            .sort({ teacherId: 1 })
            .toArray();

        response.json(teachers);

    } catch (error) {
        console.error("Error fetching teachers:", error.message);

        response.status(500).json({
            message: "Failed to fetch teachers"
        });
    }
});




/*
    CHALLENGE - TEACHERS

    Retrieve all lessons taught by a selected teacher.
*/
app.get("/teachers/:id/lessons", async function(request, response) {
    try {
        const teacherId = Number(request.params.id);

        // Validate the teacher ID
        if (!Number.isInteger(teacherId) || teacherId <= 0) {
            return response.status(400).json({
                message: "Invalid teacher ID"
            });
        }

        const database = client.db("skillspring");

        const teachersCollection = database.collection("teachers");
        const lessonsCollection = database.collection("lessons");

        // Find the selected teacher
        const teacher = await teachersCollection.findOne({
            teacherId: teacherId
        });

        if (!teacher) {
            return response.status(404).json({
                message: "Teacher not found"
            });
        }

        // Retrieve lessons associated with this teacher
        const lessons = await lessonsCollection.find({
            id: { $in: teacher.lessonIds }
        }).toArray();

        response.json({
            teacherId: teacher.teacherId,
            teacherName: teacher.firstName + " " + teacher.lastName,
            lessons: lessons
        });

    } catch (error) {
        console.error("Error fetching teacher lessons:", error.message);

        response.status(500).json({
            message: "Failed to fetch teacher lessons"
        });
    }
});


/*
    WEEK 7 - MONGODB INTEGRATION
    Update the availability of a lesson.
*/

app.put("/lessons/:id", async function(request, response) {
    try {
        const lessonId = Number(request.params.id);

        // Check that the lesson ID is valid
        if (!Number.isInteger(lessonId)) {
            return response.status(400).json({
                message: "Invalid lesson ID"
            });
        }

        // Fields that can be updated
        const allowedFields = [
            "subject",
            "location",
            "price",
            "availability",
            "image",
            "icon"
        ];

        const updates = {};

        // Only include permitted fields from the request
        for (const field of allowedFields) {
            if (request.body[field] !== undefined) {
                updates[field] = request.body[field];
            }
        }

        // Require at least one field
        if (Object.keys(updates).length === 0) {
            return response.status(400).json({
                message: "No valid lesson fields provided"
            });
        }

        // Validate numeric values
        if (
            (updates.price !== undefined &&
                (!Number.isFinite(updates.price) || updates.price < 0)) ||
            (updates.availability !== undefined &&
                (!Number.isInteger(updates.availability) ||
                 updates.availability < 0))
        ) {
            return response.status(400).json({
                message: "Invalid price or availability"
            });
        }

        // Validate text values
        for (const field of ["subject", "location", "image", "icon"]) {
            if (
                updates[field] !== undefined &&
                (typeof updates[field] !== "string" ||
                 updates[field].trim() === "")
            ) {
                return response.status(400).json({
                    message: "Invalid value for " + field
                });
            }
        }

        const lessonsCollection = client
            .db("skillspring")
            .collection("lessons");

        // Update the selected lesson
        const result = await lessonsCollection.updateOne(
            { id: lessonId },
            { $set: updates }
        );

        if (result.matchedCount === 0) {
            return response.status(404).json({
                message: "Lesson not found"
            });
        }

        response.json({
            message: "Lesson updated successfully!",
            updatedFields: Object.keys(updates)
        });

    } catch (error) {
        console.error("Error updating lesson:", error.message);

        response.status(500).json({
            message: "Failed to update lesson"
        });
    }
});



/*
    WEEK 5 - TASK 5.2
    Handle requests that do not match any route.
*/
app.use(function(request, response) {
    response.status(404).send("Page not found!");
});


// Connect to MongoDB and then start Express
connectDatabase();
