const jwt = require("jsonwebtoken");
require("dotenv").config();

// Middleware to verify the user token
exports.auth = async (req, res, next) => {
    try {
        let token = null;

        // Check for token in Authorization header
        const authHeader = req.header("Authorization");
        if (authHeader && authHeader.startsWith("Bearer ")) {
            token = authHeader.replace("Bearer ", "");
        }
        // If not in header, check for token in cookies
        else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }
        // If not in header or cookies, check for token in request body
        else if (req.body && req.body.token) {
            token = req.body.token;
        }

        // If no token found
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is missing.",
            });
        }

        // Verify the token
        try {
            const decodedPayload = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decodedPayload;
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Token is invalid or expired.",
            });
        }

        // If token is valid, proceed to the next step
        next();

    } catch (error) {
        console.error("Critical error in auth middleware:", error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong during token validation.",
        });
    }
};