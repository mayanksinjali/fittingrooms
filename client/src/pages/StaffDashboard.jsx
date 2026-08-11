import { useEffect, useRef, useState } from "react";
import { Activity, AlertCircle, ChevronRight, RotateCcw } from "lucide-react";
import Header from "../components/Header";
import Loading from "../components/Loading";
import QueueCard from "../components/QueueCard";
import RoomCard from "../components/RoomCard";
import { api } from "../api";

export default function StaffDashboard() {
  const [customers, setCustomers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const loadSequence = useRef(0);
  async function loadData() {
    const sequence = ++loadSequence.current;
    try {
      const [queue, roomData] = await Promise.all([
        api.getWaitingCustomers(),
        api.getRooms(),
      ]);
      if (sequence !== loadSequence.current) return;
      setCustomers(queue.customers);
      setRooms(roomData.rooms);
      setError("");
      setLastUpdated(new Date());
    } catch (requestError) {
      if (sequence === loadSequence.current) setError(requestError.message);
    } finally {
      if (sequence === loadSequence.current) setInitialLoading(false);
    }
  }
  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 3000);
    return () => clearInterval(timer);
  }, []);
  async function action(callback) {
    setLoading(true);
    setError("");
    try {
      await callback();
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }
  async function resetDemo() {
    setResetting(true);
    setError("");
    try {
      await api.resetDemo();
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setResetting(false);
    }
  }
  const counts = {
    waiting: customers.length,
    occupied: rooms.filter((room) => room.status === "occupied").length,
    free: rooms.filter((room) => room.status === "free").length,
    cleaning: rooms.filter((room) => room.status === "cleaning").length,
  };
  return (
    <div className="app-shell staff-shell">
      <Header staff />
      <main className="staff-main">
        <section className="dashboard-heading">
          <div>
            <p className="eyebrow">Operations</p>
            <h1>Fitting rooms</h1>
            <p>
              {rooms.length} total · {counts.free} available · {counts.occupied}{" "}
              occupied · {counts.cleaning} cleaning
            </p>
          </div>
          <div className="dashboard-actions">
            <span className="last-updated">
              <Activity size={15} />{" "}
              {lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
                : "Updating..."}
            </span>
            <button
              className="reset-button"
              onClick={resetDemo}
              disabled={resetting}
            >
              <RotateCcw size={15} />{" "}
              {resetting ? "Resetting..." : "Reset demo"}
            </button>
          </div>
        </section>
        {error && (
          <div className="alert error" role="alert">
            <AlertCircle size={17} /> <span>{error}</span>
            <button className="retry-button" onClick={loadData}>
              Retry
            </button>
          </div>
        )}
        <section className="summary-grid">
          {[
            ["waiting", "Waiting"],
            ["occupied", "Occupied"],
            ["free", "Available"],
            ["cleaning", "Cleaning"],
          ].map(([key, label]) => (
            <div className={`summary-card ${key}`} key={key}>
              <span>{label}</span>
              <strong>{counts[key]}</strong>
            </div>
          ))}
        </section>
        <section className="dashboard-section">
          <div className="section-title">
            <h2>Rooms</h2>
            <span className="section-count">{counts.free} available</span>
          </div>
          {rooms.length ? (
            <div className="rooms-grid">
              {rooms.map((room) => (
                <RoomCard
                  key={room._id}
                  room={room}
                  loading={loading}
                  onFinish={(id) => action(() => api.finishRoom(id))}
                  onFree={(id) => action(() => api.freeRoom(id))}
                />
              ))}
            </div>
          ) : initialLoading ? (
            <Loading label="Loading rooms..." />
          ) : (
            <div className="empty-queue rooms-empty">
              <span>Rooms unavailable</span>
              <h3>Unable to load fitting rooms.</h3>
              <button className="retry-button" onClick={loadData}>
                Try again
              </button>
            </div>
          )}
        </section>
        <section className="dashboard-section queue-section">
          <div className="section-title">
            <h2>Customer queue</h2>
            <button
              className="call-button"
              onClick={() => action(api.callNext)}
              disabled={loading || !customers.length || !counts.free}
            >
              Call next customer <ChevronRight size={18} />
            </button>
          </div>
          {customers.length ? (
            <div className="queue-list">
              {customers.map((customer, index) => (
                <QueueCard
                  key={customer._id}
                  customer={customer}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="empty-queue">
              <span>Queue is clear</span>
              <h3>No customers are waiting.</h3>
              <p>New arrivals will appear here automatically.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
