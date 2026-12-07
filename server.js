
import express from "express";
import pool from "./db/pool.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Default/home route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to the pet adoption agency"
    });
});

// Test database connection
app.get("/test-db", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT COUNT(*) FROM pets"
        );

        res.status(200).json({
            message: `Database connected successfully with a count of ${result.rows[0].count} records`
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Get all pets, filter by type, or search by name
app.get("/pets", async (req, res) => {
    try {
        const { type, search } = req.query;
        let result;

        if (type) {
            result = await pool.query(
                "SELECT * FROM pets WHERE type = $1",
                [type]
            );
        } else if (search) {
            result = await pool.query(
                "SELECT * FROM pets WHERE name ILIKE $1",
                [`%${search}%`]
            );
        } else {
            result = await pool.query(
                "SELECT * FROM pets ORDER BY id"
            );
        }

        res.status(200).json(result.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve pets"
        });
    }
});
// Filter pets by type
app.get("/pets/filter", async (req, res) => {
    try {
        const type = req.query.type;

        const result = await pool.query(
            "SELECT * FROM pets WHERE LOWER(type) = LOWER($1)",
            [type]
        );

        res.status(200).json(result.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve pets by type"
        });
    }
});

// Get pet by ID
app.get("/pets/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        const result = await pool.query(
            "SELECT * FROM pets WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "No pets found"
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to retrieve pets"
        });
    }
});

// Create a new pet
app.post("/pets", async (req, res) => {
    const { name, type, age } = req.body ?? {};

    if (!name || !type || age === undefined) {
        return res.status(400).json({
            message: "Name, type, and age are required"
        });
    }

    try {
        const result = await pool.query(
            "INSERT INTO pets (name, type, age) VALUES ($1, $2, $3) RETURNING *",
            [name, type, age]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to create pet"
        });
    }
});

// Update a pet by ID
app.put("/pets/:id", async (req, res) => {
    const id = Number(req.params.id);
    const { name, type, age, adopted } = req.body ?? {};

    if (!name || !type || age === undefined || adopted === undefined) {
        return res.status(400).json({
            message: "Name, type, age, and adopted are required"
        });
    }

    try {
        const result = await pool.query(
            "UPDATE pets SET name = $1, type = $2, age = $3, adopted = $4 WHERE id = $5 RETURNING *",
            [name, type, age, adopted, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "No pets found"
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to update pet"
        });
    }
});


// Delete a pet by ID
app.delete("/pets/:id", async (req, res) => {
    const id = Number(req.params.id);

    try {
        const result = await pool.query(
            "DELETE FROM pets WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "No pets found"
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete pets"
        });
    }
});

// Adopt a pet by ID
app.put("/adopt/:id", async (req, res) => {
    const id = Number(req.params.id);

    try {
        const result = await pool.query(
            "UPDATE pets SET adopted = TRUE WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "No pets found"
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to adopt pet"
        });
    }
});


// Return an adopted pet by ID
app.put("/return/:id", async (req, res) => {
    const id = Number(req.params.id);

    try {
        const result = await pool.query(
            "UPDATE pets SET adopted = FALSE WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "No pets found"
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to return pet"
        });
    }
});

// Report: Count pets by type
app.get("/reports/pets", async (req, res) => {
    try {
        const results = await pool.query(
            "SELECT type, COUNT(*)::INTEGER AS total FROM pets GROUP BY type ORDER BY total DESC"
        );

        res.status(200).json(results.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to build a report"
        });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
