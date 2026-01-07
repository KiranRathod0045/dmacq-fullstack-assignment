const API_URL = "http://localhost:4000/activities";

export const fetchActivities = async ({ tenantId, cursor, limit = 20 }) => {
    const params = new URLSearchParams({
        tenantId,
        limit,
        ...(cursor && { cursor })
    });

    const res = await fetch(`${API_URL}?${params.toString()}`);
    const json = await res.json();

    if (!json.success) throw new Error("Fetch failed");
    return json.data;
};

export const createActivity = async payload => {
    const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    const json = await res.json();
    if (!json.success) throw new Error("Create failed");
    return json.data;
};
