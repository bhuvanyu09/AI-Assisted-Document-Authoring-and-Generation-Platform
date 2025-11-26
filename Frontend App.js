import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate, useParams } from 'react-router-dom';
import { 
  LogOut, 
  Plus, 
  FileText, 
  Presentation, 
  Save, 
  Download, 
  RefreshCw, 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare,
  Sparkles,
  Check
} from 'lucide-react';

// --- Context & Utils ---

const AuthContext = React.createContext();

// Mock Data for Dashboard
const MOCK_PROJECTS = [
  { id: 1, title: "EV Market Analysis", type: "pptx", date: "2023-10-24" },
  { id: 2, title: "Q3 Financial Report", type: "docx", date: "2023-10-22" },
];

// --- Components ---

const Navbar = () => {
  const { user, logout } = React.useContext(AuthContext);
  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-blue-900 flex items-center gap-2">
          <Sparkles className="text-blue-600" size={24} />
          AI DocAuth
        </Link>
        {user && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Welcome, {user.name}</span>
            <button 
              onClick={logout}
              className="text-gray-500 hover:text-red-600 transition p-2 rounded-full hover:bg-gray-100"
            >
              <LogOut size={20} />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

const Login = () => {
  const { login } = React.useContext(AuthContext);
  const [email, setEmail] = useState("demo@example.com");

  const handleSubmit = (e) => {
    e.preventDefault();
    login(email);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md border border-gray-100">
        <div className="text-center mb-8">
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Sparkles className="text-blue-600" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Welcome Back</h2>
          <p className="text-gray-500">Sign in to manage your documents</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input 
              type="email" 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <button 
            type="submit" 
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition shadow-md"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
};

const Dashboard = () => {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">My Projects</h1>
        <Link 
          to="/new-project" 
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium flex items-center gap-2 hover:bg-blue-700 transition shadow-sm"
        >
          <Plus size={20} /> New Project
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_PROJECTS.map((project) => (
          <div key={project.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition group">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-lg ${project.type === 'pptx' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                {project.type === 'pptx' ? <Presentation size={24} /> : <FileText size={24} />}
              </div>
              <span className="text-xs text-gray-400 font-mono">{project.date}</span>
            </div>
            <h3 className="font-bold text-lg text-gray-800 mb-2 group-hover:text-blue-600 transition">{project.title}</h3>
            <p className="text-sm text-gray-500 mb-4">Click to edit and refine generated content.</p>
            <Link 
              to={`/editor/${project.id}`}
              className="block w-full text-center py-2 border border-gray-200 rounded-lg text-gray-600 font-medium hover:bg-gray-50 transition"
            >
              Open Editor
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

const ConfigProject = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({ type: 'pptx', topic: '', outline: [] });
  const [loading, setLoading] = useState(false);

  // Simulate AI Outline Generation
  const handleGenerateOutline = () => {
    if (!formData.topic) return;
    setLoading(true);
    setTimeout(() => {
      setFormData(prev => ({
        ...prev,
        outline: [
          "Market Overview",
          "Current Challenges",
          "Proposed Solutions",
          "Financial Projections",
          "Conclusion"
        ]
      }));
      setLoading(false);
      setStep(2);
    }, 1500);
  };

  const handleCreate = () => {
    // In real app: POST /projects
    navigate('/editor/new'); // Redirect to editor with new ID
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mt-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Configure New Document</h1>
        <div className="flex gap-2">
          <div className={`h-1 flex-1 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-gray-200'}`} />
          <div className={`h-1 flex-1 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`} />
        </div>
      </div>

      {step === 1 ? (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Document Type</label>
            <div className="grid grid-cols-2 gap-4">
              <button 
                type="button"
                onClick={() => setFormData({...formData, type: 'docx'})}
                className={`p-4 border-2 rounded-xl flex flex-col items-center gap-2 transition ${formData.type === 'docx' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-blue-200'}`}
              >
                <FileText size={32} />
                <span className="font-semibold">Word Document</span>
              </button>
              <button 
                type="button"
                onClick={() => setFormData({...formData, type: 'pptx'})}
                className={`p-4 border-2 rounded-xl flex flex-col items-center gap-2 transition ${formData.type === 'pptx' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 hover:border-orange-200'}`}
              >
                <Presentation size={32} />
                <span className="font-semibold">PowerPoint</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Main Topic / Prompt</label>
            <textarea 
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              rows="3"
              placeholder="E.g., A comprehensive analysis of the EV market in 2025..."
              value={formData.topic}
              onChange={(e) => setFormData({...formData, topic: e.target.value})}
            />
          </div>

          <button 
            onClick={handleGenerateOutline}
            disabled={!formData.topic || loading}
            className={`w-full py-3 rounded-lg font-bold text-white transition flex items-center justify-center gap-2 ${loading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'}`}
          >
            {loading ? <RefreshCw className="animate-spin" /> : <Sparkles />}
            {loading ? "Generating Outline..." : "AI-Suggest Outline"}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">Review Generated Outline</label>
            <div className="bg-gray-50 rounded-lg border border-gray-200 divide-y divide-gray-200">
              {formData.outline.map((item, idx) => (
                <div key={idx} className="p-3 flex items-center gap-3">
                   <span className="bg-white w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-xs font-mono text-gray-500">
                     {idx + 1}
                   </span>
                   <input 
                    value={item}
                    onChange={(e) => {
                      const newOutline = [...formData.outline];
                      newOutline[idx] = e.target.value;
                      setFormData({...formData, outline: newOutline});
                    }}
                    className="bg-transparent flex-1 focus:outline-none border-b border-transparent focus:border-blue-400"
                   />
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">You can edit these headers before generation.</p>
          </div>

          <div className="flex gap-4">
             <button 
                onClick={() => setStep(1)}
                className="flex-1 py-3 text-gray-600 font-semibold hover:bg-gray-100 rounded-lg transition"
             >
               Back
             </button>
             <button 
                onClick={handleCreate}
                className="flex-[2] bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition flex items-center justify-center gap-2"
             >
               <Check size={20} /> Generate Content
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Editor Page (Refinement Interface)
const EditorPage = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refiningId, setRefiningId] = useState(null);
  const [refinePrompt, setRefinePrompt] = useState("");

  // Mock Data Fetch
  useEffect(() => {
    setTimeout(() => {
      setProject({
        id: projectId,
        title: projectId === 'new' ? "New Project" : "EV Market Analysis",
        type: "pptx",
        sections: [
          { id: 1, heading: "Introduction", content: "The Electric Vehicle (EV) market is currently experiencing a period of rapid expansion..." },
          { id: 2, heading: "Market Trends", content: "• Battery costs are decreasing by 10% YoY.\n• Government incentives are driving consumer adoption.\n• Charging infrastructure is doubling in key regions." },
          { id: 3, heading: "Challenges", content: "Despite growth, supply chain constraints for lithium and cobalt remain a significant bottleneck..." }
        ]
      });
      setLoading(false);
    }, 1000);
  }, [projectId]);

  const handleRefine = async (sectionId) => {
    if (!refinePrompt) return;
    setRefiningId(sectionId);
    // Simulate API delay
    setTimeout(() => {
        setProject(prev => ({
            ...prev,
            sections: prev.sections.map(sec => 
                sec.id === sectionId 
                ? { ...sec, content: `(Refined with: "${refinePrompt}")\n\n${sec.content}` } 
                : sec
            )
        }));
        setRefiningId(null);
        setRefinePrompt("");
    }, 1500);
  };

  const handleExport = () => {
      // In real app: window.location.href = `http://localhost:8000/projects/${projectId}/export`;
      alert("Downloading document...");
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <RefreshCw className="animate-spin text-blue-600 mb-4" size={40} />
        <p className="text-gray-500 font-medium">Generating your document...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-20">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-20 z-40">
        <div>
            <h1 className="text-2xl font-bold text-blue-900">{project.title}</h1>
            <span className={`text-xs font-bold px-2 py-1 rounded uppercase mt-1 inline-block ${project.type === 'pptx' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                {project.type} Document
            </span>
        </div>
        <button 
            onClick={handleExport}
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-2.5 rounded-lg hover:bg-green-700 transition shadow-sm font-medium"
        >
            <Download size={18} /> Export File
        </button>
      </div>

      {/* Sections Grid */}
      <div className="grid gap-8">
        {project.sections.map((section) => (
          <div key={section.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
            
            {/* Section Header */}
            <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-lg text-gray-700 flex items-center gap-3">
                    <span className="bg-white w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-sm text-gray-500 shadow-sm">
                      {section.id}
                    </span>
                    {section.heading}
                </h3>
                <div className="flex gap-2">
                    <button className="p-2 hover:bg-white rounded-full text-gray-400 hover:text-green-600 transition hover:shadow-sm"><ThumbsUp size={18}/></button>
                    <button className="p-2 hover:bg-white rounded-full text-gray-400 hover:text-red-600 transition hover:shadow-sm"><ThumbsDown size={18}/></button>
                </div>
            </div>

            {/* Content Area */}
            <div className="p-6">
                <textarea 
                    className="w-full h-40 p-4 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-sans text-gray-700 leading-relaxed resize-none bg-gray-50/50"
                    value={section.content}
                    readOnly
                />
            </div>

            {/* AI Refinement Bar */}
            <div className="bg-blue-50/50 px-6 py-4 border-t border-blue-100">
                <div className="flex gap-3 items-center">
                    <div className="flex-1 relative">
                        <input 
                            type="text" 
                            placeholder="Instruction for AI (e.g., 'Make it punchier', 'Add statistics')"
                            className="w-full pl-10 pr-4 py-2.5 border border-blue-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition shadow-sm"
                            value={refiningId === section.id ? refinePrompt : ""}
                            onChange={(e) => {
                                if (refiningId !== section.id && refiningId !== null) return;
                                setRefiningId(section.id);
                                setRefinePrompt(e.target.value);
                            }}
                        />
                        <MessageSquare className="absolute left-3 top-3 text-blue-300" size={18} />
                    </div>
                    <button 
                        onClick={() => handleRefine(section.id)}
                        disabled={refiningId === section.id && !refinePrompt}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-medium transition shadow-sm ${
                            refiningId === section.id && loading 
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                    >
                        {refiningId === section.id && loading ? (
                            "Refining..."
                        ) : (
                            <>
                               <RefreshCw size={18} /> Refine
                            </>
                        )}
                    </button>
                </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Main App Component ---

function App() {
  const [user, setUser] = useState(null);

  const login = (email) => setUser({ name: 'Demo User', email });
  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Router>
        <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
          <Navbar />
          <div className="container mx-auto px-4 py-6">
            <Routes>
              <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
              <Route 
                path="/" 
                element={user ? <Dashboard /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/new-project" 
                element={user ? <ConfigProject /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/editor/:projectId" 
                element={user ? <EditorPage /> : <Navigate to="/login" />} 
              />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;