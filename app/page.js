"use client";

import { useState, useEffect } from "react";
import { db } from "./lib/firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

import toast, { Toaster } from "react-hot-toast";
import AuthGuard from "./components/AuthGuard";

export default function Home() {
  const [assignments, setAssignments] = useState([]);

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState("normal");

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSubject, setEditSubject] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [editPriority, setEditPriority] = useState("normal");

  const sound = () => {
    const audio = new Audio("/click.mp3");
    audio.play();
  };

  const isOverdue = (date) => new Date(date) < new Date();

  // REAL-TIME DATA
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "assignments"), (snap) => {
      let data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      // SORT BY DEADLINE
      data.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

      setAssignments(data);
    });

    return () => unsub();
  }, []);

  // ADD
  const handleAdd = async (e) => {
    e.preventDefault();

    if (!title || !subject || !deadline) {
      toast.error("Fill all fields");
      return;
    }

    await addDoc(collection(db, "assignments"), {
      title,
      subject,
      deadline,
      priority,
    });

    setTitle("");
    setSubject("");
    setDeadline("");
    setPriority("normal");

    toast.success("Task added!");
    sound();
  };

  // DELETE
  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "assignments", id));
    toast.success("Deleted!");
    sound();
  };

  // EDIT START
  const startEdit = (a) => {
    setEditingId(a.id);
    setEditTitle(a.title);
    setEditSubject(a.subject);
    setEditDeadline(a.deadline);
    setEditPriority(a.priority || "normal");
  };

  // UPDATE
  const handleUpdate = async (id) => {
    await updateDoc(doc(db, "assignments", id), {
      title: editTitle,
      subject: editSubject,
      deadline: editDeadline,
      priority: editPriority,
    });

    setEditingId(null);
    toast.success("Updated!");
  };

  return (
    <AuthGuard>
      <main className="min-h-screen bg-gray-900 text-white p-6">
        <Toaster />

        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">

          {/* LEFT */}
          <form
            onSubmit={handleAdd}
            className="bg-gray-800 p-5 rounded-lg space-y-3"
          >
            <h2 className="text-xl font-bold">Add Task</h2>

            <input
              className="w-full p-2 text-black rounded"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <input
              className="w-full p-2 text-black rounded"
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />

            <input
              type="date"
              className="w-full p-2 bg-gray-700 rounded"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />

            <select
              className="w-full p-2 text-black rounded"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="normal">Normal</option>
              <option value="urgent">Urgent</option>
            </select>

            <button className="w-full bg-green-600 p-3 rounded">
              Add Task
            </button>
          </form>

          {/* RIGHT */}
          <div className="bg-gray-800 p-5 rounded-lg">
            <h2 className="text-xl mb-4">Tasks</h2>

            {assignments.map((a) => (
              <div key={a.id} className="bg-gray-700 p-4 mb-3 rounded">

                {editingId === a.id ? (
                  <>
                    <input
                      className="w-full p-1 text-black rounded"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />

                    <input
                      className="w-full p-1 text-black rounded"
                      value={editSubject}
                      onChange={(e) => setEditSubject(e.target.value)}
                    />

                    <input
                      type="date"
                      className="w-full p-1 text-black rounded"
                      value={editDeadline}
                      onChange={(e) => setEditDeadline(e.target.value)}
                    />

                    <select
                      className="w-full p-1 text-black rounded"
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value)}
                    >
                      <option value="normal">Normal</option>
                      <option value="urgent">Urgent</option>
                    </select>

                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleUpdate(a.id)}
                        className="bg-green-600 px-3 py-1 rounded"
                      >
                        Save
                      </button>

                      <button
                        onClick={() => setEditingId(null)}
                        className="bg-gray-500 px-3 py-1 rounded"
                      >
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="font-bold">{a.title}</h3>
                    <p>{a.subject}</p>

                    <p
                      className={
                        isOverdue(a.deadline)
                          ? "text-red-500"
                          : "text-yellow-300"
                      }
                    >
                      {a.deadline}
                    </p>

                    <p
                      className={
                        a.priority === "urgent"
                          ? "text-red-400"
                          : "text-green-400"
                      }
                    >
                      {a.priority}
                    </p>

                    <div className="flex gap-2 justify-end mt-2">
                      <button
                        onClick={() => startEdit(a)}
                        className="bg-blue-600 px-3 py-1 rounded"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(a.id)}
                        className="bg-red-600 px-3 py-1 rounded"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
    </AuthGuard>
  );
}