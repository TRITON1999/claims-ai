import { useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  X,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import {
  matchDocumentType,
  getRequiredDocumentsForType,
} from "./ApplicationFormPage";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const SUPPORTED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];

const StepDocumentUpload = ({
  insuranceType,
  uploadedDocuments,
  onDocumentsChange,
  showMissingDocsWarning,
  onConfirmProceedWithMissingDocs,
  onCancelProceedWithMissingDocs
}) => {
  const fileInputRef = useRef(null);
  const [uploadError, setUploadError] = useState("");

  const handleFiles = (files) => {
    const newDocs = [];
    for (const file of files) {
      if (!SUPPORTED_TYPES.includes(file.type)) {
        setUploadError("Unsupported file type. Only PDF, JPG, PNG, JPEG allowed.");
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setUploadError("File size exceeds 10MB limit.");
        continue;
      }
      const matchedType = matchDocumentType(file.name);
      newDocs.push({
        id: `${file.name}-${file.size}-${file.lastModified || Date.now()}`,
        fileName: file.name,
        size: file.size,
        matchedType
      });
    }
    if (newDocs.length) {
      setUploadError("");
      onDocumentsChange([...(uploadedDocuments || []), ...newDocs]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const files = Array.from(e.dataTransfer.files || []);
    handleFiles(files);
  };

  const handleBrowseClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileInputChange = (e) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
    e.target.value = "";
  };

  const handleRemove = (id) => {
    onDocumentsChange((uploadedDocuments || []).filter((doc) => doc.id !== id));
  };

  const requiredDocs = getRequiredDocumentsForType(insuranceType);
  const matchedTypes = new Set(
    (uploadedDocuments || []).map((doc) => doc.matchedType)
  );

  const missingRequiredDocs = requiredDocs.filter(
    (req) => !matchedTypes.has(req)
  );

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">
        Step 3: Supporting Documents
      </h3>

      <div
        className="border-2 border-dashed border-gray-300 rounded-lg px-6 py-10 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50"
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={handleBrowseClick}
      >
        <UploadCloud className="w-10 h-10 text-gray-400 mb-3" />
        <p className="text-sm font-medium text-gray-700">
          Drag and drop files here, or click to browse
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Supported formats: PDF, JPG, PNG, JPEG. Max file size: 10MB per file.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleFileInputChange}
        />
      </div>

      {uploadError && (
        <div className="mt-3 text-sm text-red-600">
          {uploadError}
        </div>
      )}

      <div className="mt-6">
        <h4 className="text-md font-semibold mb-2">Required Documents</h4>
        {insuranceType ? (
          <ul className="space-y-2">
            {requiredDocs.map((doc) => {
              const isUploaded = matchedTypes.has(doc);
              return (
                <li key={doc} className="flex items-center text-sm">
                  {isUploaded ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-gray-400 mr-2" />
                  )}
                  <span
                    className={
                      isUploaded ? "text-green-700" : "text-gray-700"
                    }
                  >
                    {doc}
                  </span>
                </li>
              );
            })}
          </ul>
            ) : (
          <p className="text-sm text-gray-500">
            Select a policy type in Step 1 to see required documents.
          </p>
        )}
      </div>

      <div className="mt-6">
        <h4 className="text-md font-semibold mb-2">Uploaded Files</h4>
        {(uploadedDocuments || []).length === 0 ? (
          <p className="text-sm text-gray-500">
            No documents uploaded yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {(uploadedDocuments || []).map((doc) => (
              <li
                key={doc.id}
                className="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-sm"
              >
                <div className="flex items-center min-w-0">
                  <FileText className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="truncate text-gray-800">{doc.fileName}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <span>
                        {(doc.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                      <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700">
                        {doc.matchedType}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(doc.id)}
                  className="ml-3 inline-flex items-center justify-center rounded-full p-1 text-gray-400 hover:text-red-600 hover:bg-red-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {showMissingDocsWarning && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-5">
            <div className="flex items-start">
              <AlertTriangle className="w-6 h-6 text-yellow-500 mr-3 mt-1" />
              <div>
                <h4 className="text-md font-semibold text-gray-900 mb-1">
                  Missing Required Documents
                </h4>
                <p className="text-sm text-gray-700 mb-2">
                  The following required documents are missing. You can still
                  proceed, but reviewers may request them later.
                </p>
                {missingRequiredDocs.length > 0 ? (
                  <ul className="list-disc list-inside text-sm text-gray-800 mb-3">
                    {missingRequiredDocs.map((doc) => (
                      <li key={doc}>{doc}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-700 mb-3">
                    No specific required documents identified for the current
                    insurance type.
                  </p>
                )}
                <div className="flex justify-end gap-2 mt-2">
                  <button
                    type="button"
                    onClick={onCancelProceedWithMissingDocs}
                    className="px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Go Back
                  </button>
                  <button
                    type="button"
                    onClick={onConfirmProceedWithMissingDocs}
                    className="px-3 py-1.5 text-sm rounded-md bg-yellow-500 text-white hover:bg-yellow-600"
                  >
                    Continue Anyway
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StepDocumentUpload;

