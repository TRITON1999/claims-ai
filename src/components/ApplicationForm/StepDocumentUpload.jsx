import { useMemo, useRef, useState } from "react";
import {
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
  const requiredInputRefs = useRef({});
  const optionalInputRef = useRef(null);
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

  const handleFileInputChange = (e) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
    e.target.value = "";
  };

  const handleRequiredUpload = (requiredType, file) => {
    if (!file) return;
    if (!SUPPORTED_TYPES.includes(file.type)) {
      setUploadError("Unsupported file type. Only PDF, JPG, PNG, JPEG allowed.");
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError("File size exceeds 10MB limit.");
      return;
    }

    setUploadError("");

    const doc = {
      id: `${requiredType}-${file.name}-${file.size}-${file.lastModified || Date.now()}`,
      fileName: file.name,
      size: file.size,
      matchedType: requiredType,
    };

    // Replace any existing doc for this required type (keep UI simple)
    const rest = (uploadedDocuments || []).filter((d) => d.matchedType !== requiredType);
    onDocumentsChange([...rest, doc]);
  };

  const handleRemove = (id) => {
    onDocumentsChange((uploadedDocuments || []).filter((doc) => doc.id !== id));
  };

  const requiredDocs = getRequiredDocumentsForType(insuranceType);
  const matchedTypes = new Set(
    (uploadedDocuments || []).map((doc) => doc.matchedType)
  );

  const uploadedByType = useMemo(() => {
    const map = new Map();
    (uploadedDocuments || []).forEach((d) => {
      map.set(d.matchedType, d);
    });
    return map;
  }, [uploadedDocuments]);

  const missingRequiredDocs = requiredDocs.filter(
    (req) => !matchedTypes.has(req)
  );

  const optionalDocs = useMemo(() => {
    const requiredSet = new Set(requiredDocs);
    return (uploadedDocuments || []).filter((d) => !requiredSet.has(d.matchedType));
  }, [uploadedDocuments, requiredDocs]);

  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">
        Step 3: Supporting Documents
      </h3>

      {uploadError && (
        <div className="mt-3 text-sm text-red-600">
          {uploadError}
        </div>
      )}

      <div className="mt-6">
        <h4 className="text-md font-semibold mb-2">Required Documents</h4>
        <p className="text-sm text-gray-600 mb-3">
          These documents are required for every claim. Each has its own upload
          button. All other documents are optional.
        </p>

        <div className="space-y-3">
          {requiredDocs.map((docType) => {
            const uploaded = uploadedByType.get(docType);
            const isUploaded = !!uploaded;

            return (
              <div
                key={docType}
                className="rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm">
                    {isUploaded ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-gray-400" />
                    )}
                    <span className={isUploaded ? "text-green-700 font-medium" : "text-gray-900 font-medium"}>
                      {docType}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      ref={(el) => {
                        requiredInputRefs.current[docType] = el;
                      }}
                      type="file"
                      className="hidden"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const file = (e.target.files || [])[0];
                        handleRequiredUpload(docType, file);
                        e.target.value = "";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => requiredInputRefs.current[docType]?.click()}
                      className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Upload
                    </button>
                  </div>
                </div>

                {/* Uploaded file preview (just below) */}
                <div className="mt-2">
                  {uploaded ? (
                    <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm">
                      <div className="flex items-center min-w-0">
                        <FileText className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="truncate text-gray-800">{uploaded.fileName}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>{(uploaded.size / 1024 / 1024).toFixed(2)} MB</span>
                            <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-700">
                              Uploaded
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(uploaded.id)}
                        className="ml-3 inline-flex items-center justify-center rounded-full p-1 text-gray-400 hover:text-red-600 hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="text-xs text-gray-500">
                      No file uploaded yet.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h4 className="text-md font-semibold">Optional Documents</h4>
          <div>
            <input
              ref={optionalInputRef}
              type="file"
              multiple
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileInputChange}
            />
            <button
              type="button"
              onClick={() => optionalInputRef.current?.click()}
              className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Upload Optional
            </button>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-2">
          Optional files will be auto-labeled based on filename keywords (e.g.
          &quot;police&quot;, &quot;estimate&quot;, &quot;photos&quot;). These are not required to submit.
        </p>

        {optionalDocs.length === 0 ? (
          <p className="text-sm text-gray-500">
            No optional documents uploaded yet.
          </p>
        ) : (
          <ul className="space-y-2">
            {optionalDocs.map((doc) => (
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

