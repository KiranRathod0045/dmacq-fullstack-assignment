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
        <div className="container mt-4">
            <div className="card shadow-sm">
                <div className="card-body">

                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h4 className="mb-0">Activity Feed</h4>
                        <button
                            className="btn btn-primary"
                            onClick={handleAddActivity}
                        >
                            Add Activity
                        </button>
                    </div>

                    {activities.length === 0 && !loading && (
                        <div className="alert alert-secondary">
                            No activities found
                        </div>
                    )}

                    <ul className="list-group">
                        {activities.map((activity, index) => {
                            const isLast = index === activities.length - 1;

                            return (
                                <li
                                    key={activity._id}
                                    ref={isLast ? lastItemRef : null}
                                    className={`list-group-item d-flex justify-content-between ${activity.optimistic ? "opacity-50" : ""
                                        }`}
                                >
                                    <span>
                                        <strong>{activity.actorName}</strong> — {activity.type}
                                    </span>
                                    <small className="text-muted">
                                        {new Date(activity.createdAt).toLocaleString()}
                                    </small>
                                </li>
                            );
                        })}
                    </ul>

                    {loading && (
                        <div className="text-center mt-3">
                            <div className="spinner-border" />
                        </div>
                    )}

                </div>
            </div>
        </div>

    );
}

export default ActivityFeed;
