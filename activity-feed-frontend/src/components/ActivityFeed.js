import React, {
    useEffect,
    useState,
    useCallback,
    useRef
} from "react";

import { fetchActivities, createActivity } from "../api/activityApi";

const TENANT_ID = "tenant_1";

function ActivityFeed() {
    const [activities, setActivities] = useState([]);
    const [cursor, setCursor] = useState(null);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    const observerRef = useRef(null);

    const loadActivities = useCallback(async () => {
        if (loading || !hasMore) return;

        setLoading(true);

        try {
            const data = await fetchActivities({
                tenantId: TENANT_ID,
                cursor
            });

            setActivities(prev => [...prev, ...data]);
            setCursor(data.length ? data[data.length - 1].createdAt : cursor);
            setHasMore(data.length > 0);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [cursor, loading, hasMore]);

    useEffect(() => {
        loadActivities();
    }, []);

    const lastItemRef = useCallback(
        node => {
            if (loading) return;
            if (observerRef.current) observerRef.current.disconnect();

            observerRef.current = new IntersectionObserver(entries => {
                if (entries[0].isIntersecting && hasMore) {
                    loadActivities();
                }
            });

            if (node) observerRef.current.observe(node);
        },
        [loading, hasMore, loadActivities]
    );

    const handleAddActivity = async () => {
        const tempId = `temp-${Date.now()}`;

        const optimisticActivity = {
            _id: tempId,
            actorName: "Kiran",
            type: "OPTIMISTIC_EVENT",
            createdAt: new Date().toISOString(),
            optimistic: true
        };

        setActivities(prev => [optimisticActivity, ...prev]);

        try {
            const savedActivity = await createActivity({
                tenantId: TENANT_ID,
                actorId: "user_1",
                actorName: "Kiran",
                type: "OPTIMISTIC_EVENT",
                entityId: "entity_1",
                metadata: {}
            });

            setActivities(prev =>
                prev.map(item =>
                    item._id === tempId ? savedActivity : item
                )
            );
        } catch (error) {
            setActivities(prev =>
                prev.filter(item => item._id !== tempId)
            );
            alert("Failed to create activity");
        }
    };

    return (
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
            <h2>Activity Feed</h2>

            <button onClick={handleAddActivity}>
                Add Activity
            </button>

            {activities.length === 0 && !loading && (
                <p>No activities found.</p>
            )}

            <ul>
                {activities.map((activity, index) => {
                    const isLast = index === activities.length - 1;
                    return (
                        <li
                            key={activity._id}
                            ref={isLast ? lastItemRef : null}
                            style={{
                                opacity: activity.optimistic ? 0.6 : 1
                            }}
                        >
                            <strong>{activity.actorName}</strong> —{" "}
                            {activity.type}
                            {activity.optimistic && " (saving...)"}
                        </li>
                    );
                })}
            </ul>

            {loading && <p>Loading...</p>}
        </div>
    );
}

export default ActivityFeed;
