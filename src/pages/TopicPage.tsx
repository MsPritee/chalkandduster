import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import topicDetails from "../data/topicDetails";
import ContentRenderer from "../components/ContentRenderer";
import PdfViewer from "../components/PdfViewer";
import { BookOpen } from "lucide-react";

export default function TopicPage() {
  const { topic } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const topicData = topicDetails[topic as keyof typeof topicDetails];

  const [selectedSection, setSelectedSection] = useState<string | null>(
    searchParams.get("section")
  );
  const [selectedSub, setSelectedSub] = useState<string | null>(
    searchParams.get("sub")
  );

  // Sync state with URL params
  useEffect(() => {
    const section = searchParams.get("section");
    const sub = searchParams.get("sub");
    if (section && section !== selectedSection) setSelectedSection(section);
    if (sub && sub !== selectedSub) setSelectedSub(sub);
  }, [searchParams]);

  if (!topicData) {
    return (
      <div className="text-center text-xl text-red-500">Topic Not Found</div>
    );
  }

  const Icon = topicData.icon;

  // Get currently selected section data
  const sectionData =
    selectedSection &&
    topicData.sections[selectedSection as keyof typeof topicData.sections];

  // Auto-select first subtopic if none selected
  useEffect(() => {
    if (sectionData && sectionData.subtopics.length > 0 && !selectedSub) {
      const firstSub = sectionData.subtopics[0].key;
      setSelectedSub(firstSub);
      setSearchParams((prev) => {
        const sp = new URLSearchParams(prev);
        sp.set("section", selectedSection!);
        sp.set("sub", firstSub);
        return sp;
      });
    }
  }, [sectionData]);

  const subtopic =
    sectionData &&
    sectionData.subtopics.find((s) => s.key === selectedSub);

  return (
    <div className="py-16 sm:px-0">
      <div className="container-custom sm:px-2">
        <button
          className="mb-6 text-indigo-600 hover:underline"
          onClick={() => navigate("/notes")}
        >
          ← Back to Topics
        </button>

        <div className="bg-white rounded-xl sm:p-2 shadow-lg p-2 md:p-8">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-indigo-50 rounded-lg">
              <Icon className="h-8 w-8 text-indigo-600" />
            </div>
            <h1 className="text-3xl font-bold">{topicData.title}</h1>
          </div>
          <p className="text-gray-600 text-lg">{topicData.description}</p>

          {/* Take Quiz Button */}
          <div className="mt-6">
            <button
              onClick={() => navigate(`/quiz?topic=${topic}`)}
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              <BookOpen className="h-5 w-5" />
              Take Quiz
            </button>
          </div>

          <hr className="my-6" />

          {/* Section Selection */}
          <h2 className="text-2xl font-bold mb-4">Sections</h2>
          <div className="flex flex-wrap gap-4 mb-8">
            {Object.entries(topicData.sections).map(([key, section]) => (
              <button
                key={key}
                onClick={() => {
                  setSelectedSection(key);
                  setSelectedSub(null);
                  setSearchParams((prev) => {
                    const sp = new URLSearchParams(prev);
                    sp.set("section", key);
                    sp.delete("sub");
                    return sp;
                  });
                }}
                className={`px-4 py-2 rounded-lg border ${selectedSection === key
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
              >
                {section.title}
              </button>
            ))}
          </div>

          {/* Subtopic Selection */}
          {sectionData && sectionData.subtopics.length > 0 && (
            <>
              <h3 className="text-xl font-semibold mb-3">
                {sectionData.title}
              </h3>
              <div className="flex flex-wrap gap-3 mb-6">
                {sectionData.subtopics.map((sub) => (
                  <button
                    key={sub.key}
                    onClick={() => {
                      setSelectedSub(sub.key);
                      setSearchParams((prev) => {
                        const sp = new URLSearchParams(prev);
                        sp.set("section", selectedSection!);
                        sp.set("sub", sub.key);
                        return sp;
                      });
                    }}
                    className={`px-3 py-2 rounded-md border ${selectedSub === sub.key
                        ? "bg-purple-600 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                  >
                    {sub.title}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Subtopic Content */}
          {subtopic && (
            <div className="bg-gray-50 rounded-lg p-4 md:p-6">
              <h3 className="text-xl font-semibold mb-2">
                {subtopic.title}
              </h3>
              {subtopic.description && (
                <p className="mb-4 text-gray-700">{subtopic.description}</p>
              )}

              {(() => {
                let blocks = subtopic.contentBlocks || [];
                if ((subtopic as any).table) {
                  const table = (subtopic as any).table;
                  blocks.push({
                    type: "table",
                    headers: table[0] || [],
                    rows: table.slice(1) || []
                  });
                }
                if ((subtopic as any).code) {
                  blocks.push({
                    type: "code",
                    code: (subtopic as any).code,
                    language: "python"
                  });
                }
                return blocks.length > 0 ? <ContentRenderer blocks={blocks} /> : null;
              })()}

              {subtopic.pdfUrl && (
                <div className="mt-4">
                  <PdfViewer url={(subtopic as any).pdfUrl} title={`Practical Instruction Book`} height={700} useGoogleViewer={true} />
                  {/* <a
                    href={subtopic.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 hover:underline"
                  >
                    View PDF
                  </a> */}
                </div>
              )}

              {subtopic.extra && (
                <div className="text-sm text-gray-500 mt-4">
                  {subtopic.extra}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
