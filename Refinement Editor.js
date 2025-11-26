import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Save, Download, RefreshCw, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';

const mockFetchProject = async (id) => ({
  id, title: "EV Market Analysis", type: "pptx",
  sections: [
    { id: 1, heading: "Introduction", content: "The Electric Vehicle (EV) market is booming..." },
    { id: 2, heading: "Market Trends", content: "- Battery costs falling\n- Gov incentives rising" },
  ]
});

const EditorPage = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refiningId, setRefiningId] = useState(null);
  const [refinePrompt, setRefinePrompt] = useState("");

  useEffect(() => {
    setTimeout(async () => {
      const data = await mockFetchProject(projectId);
      setProject(data);
      setLoading(false);
    }, 1000);
  }, [projectId]);

  const handleRefine = async (sectionId) => {
    setRefiningId(sectionId);
    setTimeout(() => {
        setProject(prev => ({
            ...prev,
            sections: prev.sections.map(sec => 
                sec.id === sectionId 
                ? { ...sec, content: `(Refined: ${refinePrompt}) ${sec.content}` } 
                : sec
            )
        }));
        setRefiningId(null);
        setRefinePrompt("");
    }, 1500);
  };

  const handleExport = () => {
      window.location.href = `http://localhost:8000/projects/${projectId}/export`;
  };

  if (loading) return <div className="text-center mt-20">Loading AI Content...</div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-lg shadow-sm">
        <div>
            <h1 className="text-2xl font-bold text-blue-900">{project.title}</h1>
            <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded uppercase font-semibold">
                {project.type}
            </span>
        </div>
        <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
        >
            <Download size={18} /> Export Document
        </button>
      </div>

      <div className="grid gap-6">
        {project.sections.map((section) => (
          <div key={section.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
            
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-lg text-gray-700">
                    #{section.id} {section.heading}
                </h3>
                <div className="flex gap-2">
                    <button className="p-2 hover:bg-gray-200 rounded-full text-gray-500"><ThumbsUp size={16}/></button>
                    <button className="p-2 hover:bg-gray-200 rounded-full text-gray-500"><ThumbsDown size={16}/></button>
                </div>
            </div>

            <div className="p-6">
                <textarea 
                    className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                    value={section.content}
                    readOnly
                />
            </div>

            <div className="bg-blue-50 px-6 py-4 flex gap-3 items-center">
                <div className="flex-1 relative">
                    <input 
                        type="text" 
                        placeholder="Ask AI to refine this section (e.g., 'Make it punchier', 'Add data')..."
                        className="w-full pl-10 pr-4 py-2 border border-blue-200 rounded-lg focus:outline-none focus:border-blue-400"
                        value={refiningId === section.id ? refinePrompt : ""}
                        onChange={(e) => {
                            if (refiningId !== section.id && refiningId !== null) return;
                            setRefiningId(section.id);
                            setRefinePrompt(e.target.value);
                        }}
                    />
                    <MessageSquare className="absolute left-3 top-2.5 text-blue-300" size={18} />
                </div>
                <button 
                    onClick={() => handleRefine(section.id)}
                    disabled={refiningId === section.id && !refinePrompt}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition ${
                        refiningId === section.id && loading 
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                >
                    {refiningId === section.id && loading ? (
                        "Refining..."
                    ) : (
                        <>
                           <RefreshCw size={16} /> Refine
                        </>
                    )}
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EditorPage;