import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import api from "../api/client";

const SectionCard = ({ title, children }) => (
  <section className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-xl backdrop-blur-xl dark:border-white/20 dark:bg-white/10">
    <h2 className="mb-3 text-lg font-semibold">{title}</h2>
    {children}
  </section>
);

const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [usersRes, feedbackRes, notiRes, activityRes] = await Promise.all([
        api.get("/admin/users"),
        api.get("/admin/feedback"),
        api.get("/admin/notifications"),
        api.get("/admin/login-activity"),
      ]);

      setUsers(usersRes.data.users || []);
      setFeedback(feedbackRes.data.feedback || []);
      setNotifications(notiRes.data.notifications || []);
      setActivity(activityRes.data.activity || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Admin data load failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const deleteUser = async (id) => {
    try {
      await api.delete(`/admin/users/${id}`);
      toast.success("User deleted successfully.");
      setUsers((prev) => prev.filter((user) => user._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || "User delete failed.");
    }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/admin/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isRead: true } : item))
      );
    } catch {
      toast.error("Notification update failed.");
    }
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-white">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-4 px-4 py-8">
        <h1 className="text-3xl font-bold">Admin Panel</h1>
        {loading ? (
          <p className="text-slate-600 dark:text-slate-200">Loading admin data...</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard title={`Notifications (${notifications.filter((n) => !n.isRead).length} unread)`}>
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {notifications.map((item) => (
                  <div key={item._id} className="rounded-xl bg-slate-900/5 p-3 dark:bg-black/20">
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-200">{item.message}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                      {new Date(item.createdAt).toLocaleString("en-IN")}
                    </p>
                    {!item.isRead && (
                      <button
                        onClick={() => markRead(item._id)}
                        className="mt-2 rounded-md bg-violet-500/40 px-2 py-1 text-xs"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="User Login Activity">
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {activity.map((item) => (
                  <div key={item._id} className="rounded-xl bg-slate-900/5 p-3 text-sm dark:bg-black/20">
                    <p>
                      {(item.userId?.name || "Deleted user")} ({item.userId?.email || "N/A"})
                    </p>
                    <p className="text-slate-600 dark:text-slate-200">{new Date(item.loggedInAt).toLocaleString("en-IN")}</p>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="All Users">
              <div className="max-h-80 space-y-2 overflow-y-auto">
                {users.map((user) => (
                  <div key={user._id} className="flex items-center justify-between rounded-xl bg-slate-900/5 p-3 dark:bg-black/20">
                    <div className="text-sm">
                      <p className="font-medium">
                        {user.name} - {user.role}
                      </p>
                      <p className="text-slate-600 dark:text-slate-200">{user.email}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-300">
                        Last login:{" "}
                        {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString("en-IN") : "Never"}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteUser(user._id)}
                      className="rounded-md bg-red-500/30 px-2 py-1 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </SectionCard>

            <SectionCard title="Feedback Inbox">
              <div className="max-h-80 space-y-2 overflow-y-auto">
                {feedback.map((item) => (
                  <div key={item._id} className="rounded-xl bg-slate-900/5 p-3 text-sm dark:bg-black/20">
                    <p className="font-medium">
                      {item.userId?.name || "Deleted user"} ({item.userId?.email || "N/A"}) - {item.rating}/5
                    </p>
                    <p className="mt-1 text-slate-600 dark:text-slate-200">{item.message}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-300">
                      {new Date(item.createdAt).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
              </div>
            </SectionCard>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminPage;
