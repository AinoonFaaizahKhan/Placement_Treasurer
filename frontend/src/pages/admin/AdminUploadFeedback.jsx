import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { adminUploadFeedbackByEmailAPI } from "../../api/feedbackAPI";

function UploadFeedback() {
  const [pdfUrl, setPdfUrl] = useState("");
  const [email, setEmail] = useState(""); 
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("not_selected");
  const [isLoading, setIsLoading] = useState(false);

  const [params] = useSearchParams();
  const navigate = useNavigate();
  const driveId = params.get("driveId");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");

    if (!pdfUrl || !email) {
      setMessage("All fields are required");
      setIsLoading(false);
      return;
    }

    if (!driveId) {
      setMessage("Drive ID missing");
      setIsLoading(false);
      return;
    }

    const payload = {
      pdf_url: pdfUrl,
      email: email,
      is_selected: status === "selected" ? 1 : 0
    };

    try {
      await adminUploadFeedbackByEmailAPI(driveId, payload);
      setMessage("Feedback uploaded successfully!");
      setTimeout(() => navigate(-1), 1500);
    } catch (err) {
      setMessage(err.response?.data?.message || "Upload failed");
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <div className="max-w-screen-xl mx-auto px-4 py-10 animate-slide-up">
      <div className="max-w-xl mx-auto bg-dark-800 border border-dark-700 rounded-xl shadow-lg p-8 relative">
        <button 
          onClick={() => navigate(-1)}
          className="absolute top-4 right-4 text-dark-400 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="text-2xl font-semibold text-white mb-2">
          Upload Placement Feedback
        </h2>


        <p className="text-dark-400 mb-6">
          Drive ID: <span className="text-primary-400 font-medium">{driveId}</span>
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Student Email */}
          <div>
            <label className="block text-sm text-dark-300 mb-2">
              Student Email
            </label>
            <input
              type="email"
              required
              placeholder="e.g. student@nec.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="
                w-full
                px-3
                py-2
                rounded-lg
                bg-dark-700
                border
                border-dark-600
                text-white
                placeholder-dark-400
                focus:outline-none
                focus:ring-2
                focus:ring-primary-500
              "
            />
          </div>

          {/* File Input */}
          <div>
            <label className="block text-sm text-dark-300 mb-2">
              Feedback GDrive Link
            </label>
            <input
              type="url"
              required
              placeholder="https://drive.google.com/..."
              value={pdfUrl}
              onChange={(e) => setPdfUrl(e.target.value)}
              className="
                w-full
                px-3
                py-2
                rounded-lg
                bg-dark-700
                border
                border-dark-600
                text-white
                focus:outline-none
                focus:ring-2
                focus:ring-primary-500
              "
            />
          </div>


          {/* Status Select */}
          <div>
            <label className="block text-sm text-dark-300 mb-2">
              Selection Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="
                w-full
                px-3
                py-2
                rounded-lg
                bg-dark-700
                border
                border-dark-600
                text-white
                focus:outline-none
                focus:ring-2
                focus:ring-primary-500
              "
            >
              <option value="not_selected">Not Selected</option>
              <option value="selected">Selected</option>
            </select>
          </div>

          {/* Upload Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="
              bg-primary-600
              hover:bg-primary-700
              disabled:opacity-50
              transition
              text-white
              font-medium
              py-2.5
              rounded-lg
            "
          >
            {isLoading ? "Uploading..." : "Upload Feedback"}
          </button>

        </form>

        {/* Message */}
        {message && (
          <p
            className={`mt-4 text-sm ${
              message.includes("success")
                ? "text-green-400"
                : "text-rose-400"
            }`}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

export default UploadFeedback;