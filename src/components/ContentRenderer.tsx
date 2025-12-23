// src/components/ContentRenderer.tsx
import React from "react";
import CodeBlock from "./CodeBlock";
import PdfViewer from "./PdfViewer";

const transformGoogleDriveUrl = (url: string | undefined): string => {
  if (!url || !url.includes('drive.google.com')) return url || '';
  const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match) {
    const fileId = match[1];
    return `https://drive.google.com/uc?export=view&id=${encodeURIComponent(fileId)}`;
  }
  return url;
};

const extractYouTubeId = (url: string | undefined): { type: 'video' | 'playlist', id: string } | null => {
  if (!url) return null;

  // Check for playlist
  const playlistMatch = url.match(/[?&]list=([^#\&\?]*)/);
  if (playlistMatch) {
    return { type: 'playlist', id: playlistMatch[1] };
  }

  // Check for single video
  const videoMatch = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
  if (videoMatch) {
    return { type: 'video', id: videoMatch[1] };
  }

  return null;
};

interface ContentBlock {
  type: "header" | "subheader" | "text" | "code" | "image" | "table" | "pdf" | "video" | "list";
  content?: string;
  language?: string;
  code?: string;
  src?: string;
  alt?: string;
  url?: string;
  videoUrl?: string;
  caption?: string;
  headers?: string[];
  rows?: string[][];
  items?: (string | { text: string; subitems?: string[]; ordered?: boolean; listType?: "1" | "A" | "a" | "I" | "i"; bulletStyle?: "disc" | "circle" | "square" | "none" })[];
  ordered?: boolean;
  listType?: "1" | "A" | "a" | "I" | "i";
  bulletStyle?: "disc" | "circle" | "square" | "none";
}



const ContentRenderer: React.FC<{ blocks: ContentBlock[] }> = ({ blocks }) => {
  if (!blocks || blocks.length === 0) {
    return <p className="text-gray-500 dark:text-gray-400 text-center">No content available.</p>;
  }





  return (
    <div className="flex flex-col gap-4 p-4 bg-white dark:bg-gray-900">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "header":
            return (
              <h1
                key={index}
                className="text-2xl font-bold text-blue-700 dark:text-blue-400 border-b pb-2 border-gray-300 dark:border-gray-600"
              >
                {block.content}
              </h1>
            );
          case "subheader":
            return (
              <h2 key={index} className="text-xl font-semibold text-gray-800 dark:text-gray-200 mt-3">
                {block.content}
              </h2>
            );
          case "text":
            return (
              <p key={index} className="text-base leading-relaxed text-gray-700 dark:text-gray-300">
                {block.content}
              </p>
            );
          case "image":
            return (
              <img
                key={index}
                src={transformGoogleDriveUrl(block.src)}
                alt={block.alt || "Image"}
                className="rounded-2xl shadow-md w-full max-w-full object-contain"
              />
            );
          case "code":
            return (
              <div key={index} className="overflow-x-auto rounded-2xl shadow-md">

                <CodeBlock code={(block as any).code} language="python" />
              </div>
              // </div>
            );
          case "table":
            return (
              <div key={index} className="overflow-x-auto">
                <h4 className="font-bold mb-3 text-lg text-gray-900 dark:text-gray-100">Connection Details:</h4>
                {block.caption && (
                  <p className="font-semibold mb-2 text-gray-700 dark:text-gray-300">
                    {block.caption}
                  </p>
                )}
                <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-600 shadow-sm">
                  <table className="table-auto border-collapse border border-gray-300 dark:border-gray-600 w-full  min-w-full divide-y divide-gray-200 dark:divide-gray-600 text-sm">
                    <thead className="bg-gradient-to-r from-indigo-500 to-purple-600">
                      <tr>
                        {block.headers?.map((header, i) => (
                          <th
                            key={i}
                            className={`px-6 py-3 text-left text-ls font-medium text-white uppercase tracking- border border-gray-300 dark:border-gray-600  ${i === 0 ? 'text-center w-0' : // S.No - narrow
                                i === 1 ? 'text-center w-32' : // GPIO - medium
                                  i === 2 ? 'text-center w-32' : // PIN - medium
                                    i === 3 ? 'text-center w-32' : // Segment name - wider
                                      'text-center w-32' // Pin number - widest
                              }`}
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                      {block.rows?.map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                          {row.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              className={`px-6 py-4 text-sm text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600${cellIdx === 0 ? 'text-center font-mono' : // S.No - centered and bold
                                  cellIdx === 1 ? 'text-center font-medium' : // GPIO - monospace
                                    cellIdx === 2 ? 'text-center font-medium' : // PIN - monospace
                                      cellIdx === 3 ? 'text-center font-medium' : // Segment name - bold
                                        'text-center font-mono' // Pin number - monospace
                                }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          case "pdf":
            return (
              // <iframe
              //   key={index}
              //   src={block.url}
              //   className="w-full h-[600px] rounded-2xl shadow-md"
              //   title="PDF Viewer"
              // />
              <PdfViewer url={(block as any).pdfUrl} height={700} useGoogleViewer={true} />
            );
          case "video":
            const youtubeData = extractYouTubeId((block as any).videoUrl);
            if (youtubeData) {
              const embedUrl = youtubeData.type === 'playlist'
                ? `https://www.youtube.com/embed/videoseries?list=${youtubeData.id}`
                : `https://www.youtube.com/embed/${youtubeData.id}`;
              return (
                <div key={index} className="w-full rounded-2xl shadow-md overflow-hidden">
                  <iframe
                    src={embedUrl}
                    className="w-full h-[400px]"
                    title={youtubeData.type === 'playlist' ? "YouTube Playlist" : "YouTube Video"}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              );
            }
            return null;
          case "list":
            const ListComponent = block.ordered ? "ol" : "ul";
            const listClass = block.ordered
              ? `list-${block.listType === "A" ? "A" : block.listType === "a" ? "a" : block.listType === "I" ? "I" : block.listType === "i" ? "i" : "1"} text-base leading-relaxed text-gray-700 dark:text-gray-300 ml-4 list-decimal`
              : `list-${block.bulletStyle || "disc"} text-base leading-relaxed text-gray-700 dark:text-gray-300 ml-4 list-disc`;
            return (
              <ListComponent key={index} className={listClass} type={block.listType} >
                {block.items?.map((item, itemIndex) => (
                  <li key={itemIndex} className="mb-1">
                    {typeof item === 'string' ? (
                      item
                    ) : (
                      <>
                        {item.text}
                        {item.subitems && (
                          (() => {
                            const SublistComponent = item.ordered ? "ol" : "ul";
                            const sublistClass = item.ordered
                              ? `list-${item.listType === "A" ? "A" : item.listType === "a" ? "a" : item.listType === "I" ? "I" : item.listType === "i" ? "i" : "1"} text-base leading-relaxed text-gray-700 dark:text-gray-300 ml-6 mt-1 list-decimal`
                              : `list-${item.bulletStyle || "disc"} text-base leading-relaxed text-gray-700 dark:text-gray-300 ml-6 mt-1 list-disc`;
                            return (
                              <SublistComponent className={sublistClass} type={item.listType}>
                                {item.subitems.map((subitem, subIndex) => (
                                  <li key={subIndex} className="mb-1">
                                    {subitem}
                                  </li>
                                ))}
                              </SublistComponent>
                            );
                          })()
                        )}
                      </>
                    )}
                  </li>
                ))}
              </ListComponent>
            );
          default:
            return null;
        }
      })}
    </div >
  );
};

export default ContentRenderer;
