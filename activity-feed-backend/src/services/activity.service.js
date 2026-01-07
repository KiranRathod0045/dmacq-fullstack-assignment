const Activity = require("../models/Activity");

exports.createActivity = async (data) => {
    return Activity.create({
        tenantId: data.tenantId,
        actorId: data.actorId,
        actorName: data.actorName,
        type: data.type,
        entityId: data.entityId,
        metadata: data.metadata,
    });
};

exports.getActivities = async ({ tenantId, cursor, limit }) => {
    const query = {
        tenantId,
    };

    if (cursor) {
        query.createdAt = { $lt: new Date(cursor) };
    }

    return Activity.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .select("actorName type entityId metadata createdAt");
};
