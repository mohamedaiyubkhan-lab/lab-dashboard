import React, { useEffect, useMemo, useState } from "react";

import {
  Search,
  FlaskConical,
  Users,
  ClipboardList,
  Clock,
  CheckCircle,
  CalendarDays,
  UserRound,
} from "lucide-react";

import "./TestManagement.css";

const REQUEST_KEY = "doctorMedicalRecords";
const STATUS_KEY = "labRequestStatuses";

// Laboratory tests only.
// CBC is included because it may be saved as "CBC" in Doctor Medical Records.
const LAB_ALLOWED_TESTS = [
  "CBC",
  "Complete Blood Count (CBC)",
  "Blood Sugar",
  "Lipid Profile",
  "Thyroid Function Test",
  "Liver Function Test",
  "Kidney Function Test",
  "Urine Test",
  "Hemoglobin",
];

function getSavedRecords() {
  try {
    const saved = localStorage.getItem(REQUEST_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Unable to load laboratory requests:", error);
    return [];
  }
}

function getSavedStatuses() {
  try {
    const saved = localStorage.getItem(STATUS_KEY);
    const parsed = saved ? JSON.parse(saved) : {};

    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch (error) {
    console.error("Unable to load laboratory statuses:", error);
    return {};
  }
}

function getLabTests(value) {
  let tests = [];

  if (Array.isArray(value)) {
    tests = value;
  } else if (typeof value === "string" && value.trim()) {
    tests = value.split(",");
  }

  return tests
    .map((item) => {
      if (typeof item === "string") {
        return item.trim();
      }

      if (item && typeof item === "object") {
        return String(
          item.testName || item.name || item.test || ""
        ).trim();
      }

      return "";
    })
    .filter((test) => LAB_ALLOWED_TESTS.includes(test));
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function TestManagement() {
  const [records, setRecords] = useState(getSavedRecords);
  const [statuses, setStatuses] = useState(getSavedStatuses);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Listen for updates from Doctor Medical Records
  useEffect(() => {
    const updateData = () => {
      setRecords(getSavedRecords());
      setStatuses(getSavedStatuses());
    };

    window.addEventListener("storage", updateData);
    window.addEventListener("doctor-data-updated", updateData);

    return () => {
      window.removeEventListener("storage", updateData);
      window.removeEventListener("doctor-data-updated", updateData);
    };
  }, []);

  // Save Laboratory status changes
  useEffect(() => {
    localStorage.setItem(STATUS_KEY, JSON.stringify(statuses));
  }, [statuses]);

  // IMPORTANT: Read only record.labRequests.
  // Never read record.radiologyRequests here.
  const requests = useMemo(() => {
    return records.flatMap((record, recordIndex) => {
      const labTests = getLabTests(record.labRequests);

      return labTests.map((test, testIndex) => {
        const requestId =
          `${record.id ?? recordIndex}-${testIndex}-${test}`;

        return {
          requestId,
          patientName: record.patientName || "Unknown Patient",
          patientId:
            record.patientId ||
            record.patientID ||
            "Not available",
          doctorName: record.doctorName || "Not available",
          diagnosis: record.diagnosis || "Not available",
          testName: test,
          requestDate: record.createdAt || record.recordDate,
          status: statuses[requestId] || "Pending",
        };
      });
    });
  }, [records, statuses]);

  // Search and filter
  const filteredRequests = requests.filter((request) => {
    const query = search.toLowerCase().trim();

    const matchesSearch = [
      request.patientName,
      request.patientId,
      request.doctorName,
      request.testName,
      request.diagnosis,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);

    const matchesStatus =
      statusFilter === "All" || request.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Counts
  const pendingCount = requests.filter(
    (request) => request.status === "Pending"
  ).length;

  const completedCount = requests.filter(
    (request) => request.status === "Completed"
  ).length;


  const patientCount = new Set(
    requests.map((request) => request.patientName)
  ).size;

  // Update only Laboratory request status
  const updateStatus = (requestId, newStatus) => {
    if (!["Pending", "Completed"].includes(newStatus)) return;

    setStatuses((previous) => ({
      ...previous,
      [requestId]: newStatus,
    }));
  };

  return (
    <div className="lab-request-page">

      {/* HEADER */}
      <div className="lab-request-heading">
        <div>
          <h1>Test Management</h1>
          <p>
            View doctor laboratory requests and update test status.
          </p>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="lab-request-stats">

        <div className="lab-request-stat">
          <div className="lab-stat-icon purple">
            <ClipboardList size={23} />
          </div>
          <div>
            <span>Total Requests</span>
            <h2>{requests.length}</h2>
          </div>
        </div>

        <div className="lab-request-stat">
          <div className="lab-stat-icon orange">
            <Clock size={23} />
          </div>
          <div>
            <span>Pending</span>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="lab-request-stat">
          <div className="lab-stat-icon green">
            <CheckCircle size={23} />
          </div>
          <div>
            <span>Completed</span>
            <h2>{completedCount}</h2>
          </div>
        </div>

        <div className="lab-request-stat">
          <div className="lab-stat-icon blue">
            <Users size={23} />
          </div>
          <div>
            <span>Patients</span>
            <h2>{patientCount}</h2>
          </div>
        </div>

      </div>

      {/* REQUEST TABLE */}
      <div className="lab-request-card">

        <div className="lab-request-toolbar">
          <div>
            <h2>Patient Laboratory Requests</h2>
            <p>Laboratory tests received from the Doctor Dashboard.</p>
          </div>

          <div className="lab-request-filters">

            <div className="lab-request-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search patient or test..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>

            </select>

          </div>
        </div>

        <div className="lab-request-table-scroll">
          <table className="lab-request-table">

            <thead>
              <tr>
                <th>Patient Details</th>
                <th>Requested Test</th>
                <th>Doctor</th>
                <th>Diagnosis</th>
                <th>Request Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredRequests.length > 0 ? (
                filteredRequests.map((request) => (
                  <tr key={request.requestId}>

                    <td>
                      <div className="lab-patient-info">
                        <div className="lab-patient-avatar">
                          <UserRound size={19} />
                        </div>

                        <div>
                          <strong>{request.patientName}</strong>
                          <small>ID: {request.patientId}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="lab-test-info">
                        <FlaskConical size={17} />
                        <strong>{request.testName}</strong>
                      </div>
                    </td>

                    <td>{request.doctorName}</td>

                    <td>{request.diagnosis}</td>

                    <td>
                      <span className="lab-date">
                        <CalendarDays size={14} />
                        {formatDate(request.requestDate)}
                      </span>
                    </td>

                    <td>
                      <select
                        className={`lab-status-select ${request.status === "Completed"
                          ? "completed"
                          : "pending"
                          }`}
                        value={request.status}
                        onChange={(event) =>
                          updateStatus(
                            request.requestId,
                            event.target.value
                          )
                        }
                      >
                        <option value="Pending">Pending</option>

                        <option value="Completed">Completed</option>
                      </select>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="lab-request-empty">
                    <FlaskConical size={35} />
                    <strong>No laboratory requests found</strong>
                    <p>
                      Laboratory requests sent by doctors will appear here.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

    </div>
  );
}

export default TestManagement;