const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        tokenHash: {
            type: String,
            required: true
        },

        expiresAt: {
            type: Date,
            required: true
        },

        lastUsedAt: {
            type: Date,
            default: Date.now
        },

        revokedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Efficient refresh token lookups
sessionSchema.index(
    { tokenHash: 1 },
    { unique: true }
);

// Efficient user session lookups
sessionSchema.index({ user: 1 });

// Automatically delete expired sessions
sessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

module.exports = mongoose.model(
    'Session',
    sessionSchema
);