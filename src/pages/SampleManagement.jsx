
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
  TestTube,
} from "lucide-react";

import "./SampleManagement.css";

const REQUEST_KEY = "doctorMedicalRecords";
const SAMPLE_STATUS_KEY = "labSampleStatuses";

// Safely load doctor records
function getSavedRecords() {
  try {
    const saved = localStorage.getItem(REQUEST_KEY);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Error loading doctor records:", error);
    return [];
  }
}

// Safely load saved sample statuses
function getSavedStatuses() {
  try {
    const saved = localStorage.getItem(SAMPLE_STATUS_KEY);
    const parsed = saved ? JSON.parse(saved) : {};

    return parsed &&
      typeof parsed === "object" &&
      !Array.isArray(parsed)
      ? parsed
      : {};
  } catch (error) {
    console.error("Error loading sample statuses:", error);
    return {};
  }
}

// Convert lab requests into an array of test names
function getLabTests(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item;

        if (item && typeof item === "object") {
          return item.testName || item.name || item.test || "";
        }

        return "";
      })
      .filter(Boolean);
  }

  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }

  return [];
}

// Format dates
function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// Determine sample type
function getSampleType(testName) {
  const test = String(testName).toLowerCase();

  if (test.includes("urine") || test.includes("urinalysis")) {
    return "Urine";
  }

  if (
    test.includes("stool") ||
    test.includes("faecal") ||
    test.includes("fecal")
  ) {
    return "Stool";
  }

  if (test.includes("sputum")) {
    return "Sputum";
  }

  if (
    test.includes("swab") ||
    test.includes("culture")
  ) {
    return "Swab / Other";
  }

  return "Blood";
}

function SampleManagement() {
  // Load records from Doctor Dashboard
  const [records, setRecords] = useState(() => getSavedRecords());

  // IMPORTANT: Load saved statuses during initialization.
  // Do not initialize this state with an empty object.
  const [statuses, setStatuses] = useState(() => getSavedStatuses());

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Refresh data when doctor records change in another tab
  useEffect(() => {
    const updateData = () => {
      setRecords(getSavedRecords());
      setStatuses(getSavedStatuses());
    };

    window.addEventListener("storage", updateData);
    window.addEventListener("doctor-data-updated", updateData);
    window.addEventListener("sample-status-updated", updateData);

    return () => {
      window.removeEventListener("storage", updateData);
      window.removeEventListener("doctor-data-updated", updateData);
      window.removeEventListener("sample-status-updated", updateData);
    };
  }, []);

  // Convert doctor records into individual sample requests
  const samples = useMemo(() => {
    return records.flatMap((record, recordIndex) => {
      const labTests = getLabTests(record.labRequests);

      return labTests.map((test, testIndex) => {
        // Keep the same request ID for the same doctor record and test
        const requestId = `${record.id ?? recordIndex}-${testIndex}-${test}`;

        return {
          requestId,
          patientName:
            record.patientName ||
            record.name ||
            "Unknown Patient",

          patientId:
            record.patientId ||
            record.patientID ||
            "Not available",

          doctorName:
            record.doctorName ||
            record.doctor ||
            "Not available",

          diagnosis:
            record.diagnosis ||
            "Not available",

          testName: test,

          sampleType: getSampleType(test),

          requestDate:
            record.createdAt ||
            record.recordDate ||
            record.date,

          status:
            statuses[requestId] === "Collected"
              ? "Collected"
              : "Pending",
        };
      });
    });
  }, [records, statuses]);

  // Search and filter samples
  const filteredSamples = useMemo(() => {
    return samples.filter((sample) => {
      const query = search.toLowerCase().trim();

      const matchesSearch = [
        sample.patientName,
        sample.patientId,
        sample.doctorName,
        sample.testName,
        sample.sampleType,
        sample.diagnosis,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        sample.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [samples, search, statusFilter]);

  // Statistics
  const pendingCount = samples.filter(
    (sample) => sample.status === "Pending"
  ).length;

  const collectedCount = samples.filter(
    (sample) => sample.status === "Collected"
  ).length;

  const patientCount = new Set(
    samples.map((sample) =>
      sample.patientId !== "Not available"
        ? sample.patientId
        : sample.patientName
    )
  ).size;

  // Update and immediately save sample status
  const updateSampleStatus = (requestId, newStatus) => {
    if (!["Pending", "Collected"].includes(newStatus)) {
      return;
    }

    const updatedStatuses = {
      ...statuses,
      [requestId]: newStatus,
    };

    try {
      // Save before updating the UI
      localStorage.setItem(
        SAMPLE_STATUS_KEY,
        JSON.stringify(updatedStatuses)
      );

      setStatuses(updatedStatuses);

      // Notify other pages in the same tab
      window.dispatchEvent(
        new CustomEvent("sample-status-updated")
      );
    } catch (error) {
      console.error("Unable to save sample status:", error);
      alert("Unable to save sample status. Please try again.");
    }
  };

  return (
    <div className="sample-page">

      {/* HEADER */}
      <div className="sample-heading">
        <div>
          <h1>Sample Management</h1>
          <p>
            View patient details and manage laboratory sample collection.
          </p>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="sample-stats">

        <div className="sample-stat-card">
          <div className="sample-stat-icon purple">
            <ClipboardList size={23} />
          </div>

          <div>
            <span>Total Samples</span>
            <h2>{samples.length}</h2>
          </div>
        </div>

        <div className="sample-stat-card">
          <div className="sample-stat-icon orange">
            <Clock size={23} />
          </div>

          <div>
            <span>Pending Collection</span>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="sample-stat-card">
          <div className="sample-stat-icon green">
            <CheckCircle size={23} />
          </div>

          <div>
            <span>Collected</span>
            <h2>{collectedCount}</h2>
          </div>
        </div>

        <div className="sample-stat-card">
          <div className="sample-stat-icon blue">
            <Users size={23} />
          </div>

          <div>
            <span>Patients</span>
            <h2>{patientCount}</h2>
          </div>
        </div>

      </div>

      {/* SAMPLE TABLE */}
      <div className="sample-card">

        <div className="sample-toolbar">

          <div>
            <h2>Patient Sample Details</h2>
            <p>
              Laboratory requests received from the Doctor Dashboard.
            </p>
          </div>

          <div className="sample-filters">

            {/* SEARCH */}
            <div className="sample-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search patient or test..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            {/* STATUS FILTER */}
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Collected">Collected</option>
            </select>

          </div>
        </div>

        {/* TABLE */}
        <div className="sample-table-scroll">

          <table className="sample-table">

            <thead>
              <tr>
                <th>Patient Details</th>
                <th>Requested Test</th>
                <th>Sample Type</th>
                <th>Doctor</th>
                <th>Diagnosis</th>
                <th>Request Date</th>
                <th>Sample Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredSamples.length > 0 ? (
                filteredSamples.map((sample) => (
                  <tr key={sample.requestId}>

                    {/* PATIENT */}
                    <td>
                      <div className="sample-patient-info">

                        <div className="sample-avatar">
                          <UserRound size={19} />
                        </div>

                        <div>
                          <strong>{sample.patientName}</strong>
                          <small>ID: {sample.patientId}</small>
                        </div>

                      </div>
                    </td>

                    {/* TEST */}
                    <td>
                      <div className="sample-test-info">
                        <FlaskConical size={17} />
                        <strong>{sample.testName}</strong>
                      </div>
                    </td>

                    {/* SAMPLE TYPE */}
                    <td>
                      <span className="sample-type">
                        <TestTube size={15} />
                        {sample.sampleType}
                      </span>
                    </td>

                    {/* DOCTOR */}
                    <td>{sample.doctorName}</td>

                    {/* DIAGNOSIS */}
                    <td>{sample.diagnosis}</td>

                    {/* DATE */}
                    <td>
                      <span className="sample-date">
                        <CalendarDays size={14} />
                        {formatDate(sample.requestDate)}
                      </span>
                    </td>

                    {/* SAMPLE STATUS */}
                    <td>
                      <select
                        className={`sample-status-select ${
                          sample.status === "Collected"
                            ? "collected"
                            : "pending"
                        }`}
                        value={sample.status}
                        onChange={(event) =>
                          updateSampleStatus(
                            sample.requestId,
                            event.target.value
                          )
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="Collected">Collected</option>
                      </select>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="sample-empty">

                    <TestTube size={36} />

                    <strong>No sample requests found</strong>

                    <p>
                      Lab requests sent by doctors will appear here.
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

export default SampleManagement;
