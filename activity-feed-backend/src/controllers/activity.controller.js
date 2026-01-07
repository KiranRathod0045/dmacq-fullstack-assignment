const activityService = require("../services/activity.service");

exports.createActivity = async (req, res) => {
    try {
        const activity = await activityService.createActivity(req.body);
        res.status(201).json({ success: true, data: activity });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getActivities = async (req, res) => {
    try {
        const { tenantId, cursor, limit } = req.query;

        if (!tenantId) {
            return res
                .status(400)
                .json({ success: false, message: "tenantId is required" });
        }

        const activities = await activityService.getActivities({
            tenantId,
            cursor,
            limit: Number(limit) || 20,
        });

        res.json({ success: true, data: activities });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
