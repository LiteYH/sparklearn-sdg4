// TODO: Make sure lang selection in Dashboard persists here

import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { UserButton } from "@clerk/clerk-react";
import { ArrowLeft, CheckCircle2, Loader } from "lucide-react";
import Galaxy from "@/components/Galaxy";
import { Document, Page, pdfjs } from "react-pdf";
// import "react-pdf/dist/esm/Page/AnnotationLayer.css";
// import "react-pdf/dist/esm/Page/TextLayer.css";

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export default function Lesson() {
  const navigate = useNavigate();
  const { id } = useParams();
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pdfData, setPdfData] = useState<Blob | null>(null);
  const [lessonTitle, setLessonTitle] = useState<string>("Loading...");

  // Get language from localStorage or default to 'en'
  const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";
  const globalId = parseInt(id);
  const lang = (globalId >= 1 && globalId <= 4) ? "en" :
      (globalId >= 5 && globalId <= 8) ? "ms" :
          (globalId >= 9 && globalId <= 12) ? "zh" : "en";

  // Calculate the local lesson number (1-4) based on global ID and language
  const getLocalLessonNumber = () => {
    if (!id) return 1;
    if (globalId >= 1 && globalId <= 4) return globalId;
    if (globalId >= 5 && globalId <= 8) return globalId - 4;
    if (globalId >= 9 && globalId <= 12) return globalId - 8;
    return 1;
  };

  const localLessonNum = getLocalLessonNumber();
  const pdfUrl = `${apiBaseUrl}/storage/files/${lang}_${localLessonNum}.pdf`;

  // Lessons data - unified 12-lesson structure (EN, MS, ZH)
  const allLessons = [
    // English lessons (1-4)
    { id: 1, title: "Integration", lang: "en" },
    { id: 2, title: "Indefinite Integral", lang: "en" },
    { id: 3, title: "Definite Integral", lang: "en" },
    { id: 4, title: "Applications of Integration", lang: "en" },
    // Malay lessons (5-8)
    { id: 5, title: "Pengamiran", lang: "ms" },
    { id: 6, title: "Kamiran Tak Tentu", lang: "ms" },
    { id: 7, title: "Kamiran Tentu", lang: "ms" },
    { id: 8, title: "Aplikasi Pengamiran", lang: "ms" },
    // Chinese lessons (9-12)
    { id: 9, title: "Integration (积分)", lang: "zh" },
    { id: 10, title: "Indefinite Integral (不定积分)", lang: "zh" },
    { id: 11, title: "Definite Integral (定积分)", lang: "zh" },
    { id: 12, title: "Applications of Integration (积分的应用)", lang: "zh" },
  ];

  // Get lesson title based on lesson id
  useEffect(() => {
    if (id) {
      const lesson = allLessons.find(l => l.id === parseInt(id));
      setLessonTitle(lesson?.title || "Lesson");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const progress = numPages ? ((currentPage) / numPages) * 100 : 0;

  // Calculate responsive page width based on container
  const getPageWidth = () => {
    if (containerRef.current) {
      return Math.max(200, containerRef.current.clientWidth - 32);
    }
    return 700;
  };

  // Fetch PDF from API endpoint and convert to Blob - only once on mount
  useEffect(() => {
    const fetchPdf = async () => {
      try {
        setLoading(true);
        setError(null);
        setCurrentPage(1); // Reset to first page

        const response = await fetch(pdfUrl);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const blob = await response.blob();

        // Verify it's a PDF
        if (!blob.type.includes('pdf') && !blob.type.includes('application/octet-stream')) {
          console.warn(`Content-Type: ${blob.type}, treating as PDF anyway`);
        }

        setPdfData(blob);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch PDF:", err);
        setError(`Failed to load PDF: ${lang}_${id}.pdf. ${err instanceof Error ? err.message : 'Unknown error'}`);
        setLoading(false);
      }
    };

    if (id && lang) {
      fetchPdf();
    }
    // Only fetch when id or lang changes, NOT when pdfUrl changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, lang]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setLoading(false);
    setError(null);
  };

  const onDocumentLoadError = () => {
    setError(`Failed to load PDF: ${lang}_${id}.pdf`);
    setLoading(false);
  };

  const handleNext = () => {
    if (numPages && currentPage < numPages) {
      setCurrentPage(currentPage + 1);
    } else if (numPages && currentPage === numPages) {
      navigate(`/quiz/${id}`);
    }
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Galaxy Background */}
      <div className="fixed inset-0 z-0">
        <Galaxy 
          mouseRepulsion={true}
          mouseInteraction={true}
          density={1.2}
          glowIntensity={0.5}
          saturation={0.0}
          hueShift={240}
          transparent={false}
        />
      </div>

      {/* Content Overlay */}
      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-white/10 bg-black/30 backdrop-blur-md sticky top-0 z-20">
          <div className="container mx-auto px-4 py-3 sm:py-4">
            <div className="flex items-center gap-2 sm:gap-4">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate("/dashboard")}
                className="hover:bg-white/10 text-white w-9 h-9 sm:w-10 sm:h-10"
              >
                <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1 sm:mb-2 gap-2">
                  <h1 className="text-sm sm:text-base md:text-xl font-bold text-white truncate">{lessonTitle}</h1>
                  <span className="text-xs sm:text-sm text-gray-400 flex-shrink-0">
                    {currentPage} / {numPages || "..."}
                  </span>
                </div>
                <Progress value={progress} className="h-1.5 sm:h-2 bg-gray-800" />
              </div>
              <UserButton 
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8 sm:w-10 sm:h-10"
                  }
                }}
              />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-4 sm:py-6 md:py-8">
          <Card className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8 lg:p-12 shadow-xl bg-white/5 backdrop-blur-md border border-white/10">
            <div className="space-y-4 sm:space-y-6 md:space-y-8 flex flex-col justify-between">
              {/* PDF Viewer */}
              <div ref={containerRef} className="flex-1 flex flex-col items-center justify-start bg-gray-900/50 rounded-lg overflow-auto">
                {error ? (
                  <div className="text-center space-y-4 py-12">
                    <p className="text-red-400 font-semibold">{error}</p>
                    <p className="text-gray-400 text-sm">API: {pdfUrl}</p>
                  </div>
                ) : loading ? (
                  <div className="flex flex-col items-center justify-center space-y-2 py-12">
                    <Loader className="w-8 h-8 animate-spin text-purple-500" />
                    <p className="text-gray-400">Loading PDF...</p>
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-full p-4">
                    <Document
                      file={pdfData}
                      onLoadSuccess={onDocumentLoadSuccess}
                      onLoadError={onDocumentLoadError}
                      loading={<div className="text-gray-400">Processing PDF...</div>}
                    >
                      <Page
                        pageNumber={currentPage}
                        width={getPageWidth()}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                      />
                    </Document>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 sm:pt-6 md:pt-8 border-t border-white/10">
                {currentPage > 1 ? (
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handlePrevious}
                    className="min-h-[44px] border-gray-600 bg-gray-800/50 text-white hover:bg-gray-700/80 hover:border-gray-500 text-sm sm:text-base"
                  >
                    Previous
                  </Button>
                ) : (
                  <div></div>
                )}

                <Button
                  size="lg"
                  onClick={handleNext}
                  disabled={loading || numPages === null}
                  className={`min-h-[44px] text-sm sm:text-base ${numPages && currentPage === numPages
                    ? "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white" 
                    : "bg-purple-600 hover:bg-purple-700 text-white"}`}
                >
                  {numPages && currentPage === numPages ? "Start Practice" : "Next"}
                </Button>
              </div>
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
}
