const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: [
                "PLANNING",
                "ACTIVE",
                "ON_HOLD",
                "COMPLETED",
                "ARCHIVED"
            ],
            default: "PLANNING",
            required: true
        },

        startDate: {
            type: Date
        },

        deadline: {
            type: Date,
            validate: {
                validator: function (value) {
                    if (!this.startDate || !value) {
                        return true;
                    }

                    return value >= this.startDate;
                },
                message: "Deadline cannot be before the start date"
            }
        }
    },
    {
        timestamps: true
    }
);

projectSchema.index({ owner: 1 });

module.exports = mongoose.model("Project", projectSchema);