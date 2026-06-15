import React, { useRef, useState } from 'react';
import { JourneyMapData, EmotionType, Stage } from '../types';
import { 
  Smile, 
  Meh, 
  Frown, 
  AlertCircle, 
  Zap, 
  MousePointer2, 
  Heart,
  Share2,
  Download,
  Loader2,
  Plus,
  Trash2,
  Edit3,
  Check,
  X
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface JourneyVisualizerProps {
  data: JourneyMapData;
  onUpdateJourney?: (updatedData: JourneyMapData) => void;
}

const EmotionIcon = ({ emotion, className = "w-8 h-8" }: { emotion: EmotionType; className?: string }) => {
  switch (emotion) {
    case EmotionType.HAPPY:
    case EmotionType.EXCITED:
      return <Smile className={`${className} text-green-500 fill-green-100`} />;
    case EmotionType.NEUTRAL:
      return <Meh className={`${className} text-yellow-500 fill-yellow-100`} />;
    case EmotionType.FRUSTRATED:
    case EmotionType.ANGRY:
    case EmotionType.CONFUSED:
      return <Frown className={`${className} text-red-500 fill-red-100`} />;
    default:
      return <Meh className={`${className} text-gray-400`} />;
  }
};

const EmotionBadge = ({ emotion }: { emotion: EmotionType }) => {
  const colors = {
    [EmotionType.HAPPY]: "bg-green-100 text-green-700 border-green-200",
    [EmotionType.EXCITED]: "bg-green-100 text-green-700 border-green-200",
    [EmotionType.NEUTRAL]: "bg-yellow-100 text-yellow-700 border-yellow-200",
    [EmotionType.FRUSTRATED]: "bg-red-100 text-red-700 border-red-200",
    [EmotionType.ANGRY]: "bg-red-100 text-red-700 border-red-200",
    [EmotionType.CONFUSED]: "bg-orange-100 text-orange-700 border-orange-200",
  };

  return (
    <span className={`text-xs px-2 py-1 rounded-full border ${colors[emotion]} font-medium capitalize`}>
      {emotion.toLowerCase()}
    </span>
  );
};

export const JourneyVisualizer: React.FC<JourneyVisualizerProps> = ({ data, onUpdateJourney }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Editing state for Title and Description
  const [editingTitle, setEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState(data.title);
  
  const [editingDesc, setEditingDesc] = useState(false);
  const [tempDesc, setTempDesc] = useState(data.description);

  // Active stage general fields (name, description) editing state
  const [editingStage, setEditingStage] = useState<{
    stageId: string;
    field: 'name' | 'description';
    value: string;
  } | null>(null);

  // Active emotion select stage ID
  const [activeEmotionSelect, setActiveEmotionSelect] = useState<string | null>(null);

  // List item editing state (touchpoint, painPoint, opportunity)
  const [editingItem, setEditingItem] = useState<{
    stageId: string;
    type: 'touchpoints' | 'painPoints' | 'opportunities';
    index: number;
    value: string;
  } | null>(null);

  const updateGeneralInfo = (field: 'title' | 'description', value: string) => {
    if (!onUpdateJourney) return;
    onUpdateJourney({
      ...data,
      [field]: value
    });
  };

  const updateStageInfo = (stageId: string, updates: Partial<Stage>) => {
    if (!onUpdateJourney) return;
    const updatedStages = data.stages.map(s => {
      if (s.id === stageId) {
        return { ...s, ...updates };
      }
      return s;
    });
    onUpdateJourney({
      ...data,
      stages: updatedStages
    });
  };

  const handleUpdateItem = (
    stageId: string, 
    type: 'touchpoints' | 'painPoints' | 'opportunities', 
    index: number, 
    newValue: string
  ) => {
    if (!onUpdateJourney) return;
    const updatedStages = data.stages.map(s => {
      if (s.id === stageId) {
        const list = [...s[type]];
        list[index] = newValue;
        return { ...s, [type]: list };
      }
      return s;
    });
    onUpdateJourney({
      ...data,
      stages: updatedStages
    });
  };

  const handleAddItem = (
    stageId: string, 
    type: 'touchpoints' | 'painPoints' | 'opportunities'
  ) => {
    if (!onUpdateJourney) return;
    
    let defaultText = '';
    if (type === 'touchpoints') defaultText = 'New Touchpoint';
    if (type === 'painPoints') defaultText = 'New Pain Point';
    if (type === 'opportunities') defaultText = 'New Opportunity';

    let newIndex = 0;
    const updatedStages = data.stages.map(s => {
      if (s.id === stageId) {
        const list = [...s[type], defaultText];
        newIndex = list.length - 1;
        return { ...s, [type]: list };
      }
      return s;
    });

    onUpdateJourney({
      ...data,
      stages: updatedStages
    });

    setEditingItem({
      stageId,
      type,
      index: newIndex,
      value: defaultText
    });
  };

  const handleDeleteItem = (
    stageId: string, 
    type: 'touchpoints' | 'painPoints' | 'opportunities', 
    index: number
  ) => {
    if (!onUpdateJourney) return;
    const updatedStages = data.stages.map(s => {
      if (s.id === stageId) {
        const list = s[type].filter((_, i) => i !== index);
        return { ...s, [type]: list };
      }
      return s;
    });
    onUpdateJourney({
      ...data,
      stages: updatedStages
    });
  };

  const handleExport = async () => {
    if (!scrollContainerRef.current) return;
    
    setIsExporting(true);
    try {
      const canvas = await html2canvas(scrollContainerRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      pdf.setFontSize(24);
      pdf.text(data.title, 10, 15);
      
      pdf.setFontSize(10);
      pdf.setTextColor(100);
      const splitDesc = pdf.splitTextToSize(data.description, pdfWidth - 20);
      pdf.text(splitDesc, 10, 22);

      const headerHeight = 35;
      const imgProps = pdf.getImageProperties(imgData);
      const imgWidth = pdfWidth - 20;
      const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

      const maxImgHeight = pdfHeight - headerHeight - 10;
      let finalWidth = imgWidth;
      let finalHeight = imgHeight;

      if (imgHeight > maxImgHeight) {
        finalHeight = maxImgHeight;
        finalWidth = (imgProps.width * finalHeight) / imgProps.height;
      }
      
      const xOffset = 10 + (imgWidth - finalWidth) / 2;
      pdf.addImage(imgData, 'PNG', xOffset, headerHeight, finalWidth, finalHeight);
      pdf.save(`${data.title.replace(/\s+/g, '_')}_Journey_Map.pdf`);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Could not export PDF.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = () => {
    const subject = encodeURIComponent(`Journey Map: ${data.title}`);
    
    let bodyText = `Check out this customer journey map: ${data.title}\n\n`;
    bodyText += `${data.description}\n\n`;
    bodyText += `STAGES OVERVIEW:\n`;
    
    data.stages.forEach((stage, i) => {
      bodyText += `\n${i + 1}. ${stage.name} (${stage.emotion})\n`;
      bodyText += `   ${stage.description}\n`;
      if (stage.opportunities.length > 0) {
        bodyText += `   Top Opportunity: ${stage.opportunities[0]}\n`;
      }
    });

    const body = encodeURIComponent(bodyText);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  // Sync internal states when external data resets/changes (e.g., templates or new designs)
  React.useEffect(() => {
    setTempTitle(data.title);
  }, [data.title]);

  React.useEffect(() => {
    setTempDesc(data.description);
  }, [data.description]);

  return (
    <div id="journey-visualizer-card" className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-gradient-to-r from-indigo-50 to-white">
        <div className="flex-1 mr-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide">
              {onUpdateJourney ? "Interactive Editor Mode" : "AI-Powered Journey Mapping"}
            </span>
          </div>
          
          {onUpdateJourney && editingTitle ? (
            <input
              id="journey-title-input"
              type="text"
              value={tempTitle}
              onChange={(e) => setTempTitle(e.target.value)}
              onBlur={() => {
                setEditingTitle(false);
                if (tempTitle.trim() !== '') {
                  updateGeneralInfo('title', tempTitle);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setEditingTitle(false);
                  if (tempTitle.trim() !== '') {
                    updateGeneralInfo('title', tempTitle);
                  }
                } else if (e.key === 'Escape') {
                  setEditingTitle(false);
                  setTempTitle(data.title);
                }
              }}
              className="text-2xl font-bold text-gray-900 border-b-2 border-indigo-500 focus:outline-none bg-indigo-50/50 px-1 py-1 rounded w-full max-w-xl"
              autoFocus
            />
          ) : (
            <h2 
              onClick={() => {
                if (onUpdateJourney) {
                  setTempTitle(data.title);
                  setEditingTitle(true);
                }
              }}
              className={`text-2xl font-bold text-gray-900 group/title flex items-center gap-2 ${onUpdateJourney ? 'cursor-pointer hover:bg-indigo-50/30 rounded px-1' : ''}`}
            >
              <span>{data.title}</span>
              {onUpdateJourney && (
                <span className="opacity-0 group-hover/title:opacity-100 text-xs font-normal text-indigo-500 transition-opacity">
                  <Edit3 size={14} className="inline mr-1" />Edit Title
                </span>
              )}
            </h2>
          )}

          {onUpdateJourney && editingDesc ? (
            <textarea
              id="journey-description-textarea"
              value={tempDesc}
              onChange={(e) => setTempDesc(e.target.value)}
              onBlur={() => {
                setEditingDesc(false);
                updateGeneralInfo('description', tempDesc);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  setEditingDesc(false);
                  updateGeneralInfo('description', tempDesc);
                } else if (e.key === 'Escape') {
                  setEditingDesc(false);
                  setTempDesc(data.description);
                }
              }}
              className="text-gray-500 mt-1 max-w-2xl border-b-2 border-indigo-500 focus:outline-none bg-indigo-50/50 px-1 py-1 rounded w-full text-sm h-16"
              autoFocus
            />
          ) : (
            <p 
              onClick={() => {
                if (onUpdateJourney) {
                  setTempDesc(data.description);
                  setEditingDesc(true);
                }
              }}
              className={`text-gray-500 mt-1 max-w-2xl text-sm group/desc flex items-center gap-2 ${onUpdateJourney ? 'cursor-pointer hover:bg-indigo-50/30 rounded px-1' : ''}`}
            >
              <span>{data.description}</span>
              {onUpdateJourney && (
                <span className="opacity-0 group-hover/desc:opacity-100 text-xs font-normal text-indigo-500 transition-opacity inline-flex items-center gap-1">
                  <Edit3 size={12} />Edit Description
                </span>
              )}
            </p>
          )}
        </div>
        <div className="flex gap-2 flex-shrink-0">
           <button 
             id="share-journey-btn"
             onClick={handleShare}
             className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-indigo-600 bg-white border border-gray-200 hover:border-indigo-200 rounded-lg transition-colors"
           >
            <Share2 size={16} />
            Share
           </button>
           <button 
             id="export-pdf-btn"
             onClick={handleExport}
             disabled={isExporting}
             className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm disabled:bg-indigo-400 disabled:cursor-not-allowed"
           >
            {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {isExporting ? 'Exporting...' : 'Export PDF'}
           </button>
        </div>
      </div>

      {/* Visualization Container - Horizontal Scroll */}
      <div className="flex-1 overflow-x-auto overflow-y-auto p-8 hide-scrollbar">
        <div ref={scrollContainerRef} className="min-w-[1000px] grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-8 relative p-4">
          
          {/* Connecting Line */}
          <div className="absolute top-[180px] left-14 right-14 h-1 bg-indigo-100 -z-10 rounded-full">
            <div className="h-full w-full bg-gradient-to-r from-indigo-200 via-purple-200 to-indigo-200 opacity-50"></div>
          </div>

          {data.stages.map((stage, index) => (
            <div key={stage.id} className="flex flex-col gap-6 group/stage text-left bg-white/50 p-2 rounded-xl border border-transparent hover:bg-slate-50/40 hover:border-slate-100 transition-all duration-300">
              
              {/* Top Section: Stage Info */}
              <div className="text-center relative">
                <div className="w-10 h-10 mx-auto bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg mb-4 ring-4 ring-white z-10 relative">
                  {index + 1}
                </div>
                
                {onUpdateJourney && editingStage && editingStage.stageId === stage.id && editingStage.field === 'name' ? (
                  <input
                    type="text"
                    value={editingStage.value}
                    onChange={(e) => setEditingStage({ ...editingStage, value: e.target.value })}
                    onBlur={() => {
                      if (editingStage.value.trim() !== '') {
                        updateStageInfo(stage.id, { name: editingStage.value });
                      }
                      setEditingStage(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (editingStage.value.trim() !== '') {
                          updateStageInfo(stage.id, { name: editingStage.value });
                        }
                        setEditingStage(null);
                      } else if (e.key === 'Escape') {
                        setEditingStage(null);
                      }
                    }}
                    className="text-lg font-bold text-center text-gray-800 mb-2 border-b-2 border-indigo-500 focus:outline-none bg-indigo-50/50 px-1 py-0.5 rounded w-full"
                    autoFocus
                  />
                ) : (
                  <h3 
                    onClick={() => onUpdateJourney && setEditingStage({ stageId: stage.id, field: 'name', value: stage.name })}
                    className={`text-lg font-bold text-gray-800 mb-2 group/stagename inline-block px-2 ${onUpdateJourney ? 'cursor-pointer hover:bg-indigo-50 hover:text-indigo-900 rounded transition-colors w-full text-center' : ''}`}
                    title={onUpdateJourney ? "Click to edit stage name" : undefined}
                  >
                    <span>{stage.name}</span>
                    {onUpdateJourney && (
                      <span className="opacity-0 group-hover/stagename:opacity-100 text-[10px] ml-1 font-normal text-indigo-400">
                        <Edit3 size={10} className="inline animate-fade-in" />
                      </span>
                    )}
                  </h3>
                )}

                {onUpdateJourney && editingStage && editingStage.stageId === stage.id && editingStage.field === 'description' ? (
                  <textarea
                    value={editingStage.value}
                    onChange={(e) => setEditingStage({ ...editingStage, value: e.target.value })}
                    onBlur={() => {
                      if (editingStage.value.trim() !== '') {
                        updateStageInfo(stage.id, { description: editingStage.value });
                      }
                      setEditingStage(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        if (editingStage.value.trim() !== '') {
                          updateStageInfo(stage.id, { description: editingStage.value });
                        }
                        setEditingStage(null);
                      } else if (e.key === 'Escape') {
                        setEditingStage(null);
                      }
                    }}
                    className="text-xs text-gray-600 block text-center border-b-2 border-indigo-500 focus:outline-none bg-indigo-50/50 px-1 py-0.5 rounded w-full h-[60px] resize-none"
                    autoFocus
                  />
                ) : (
                  <p 
                    onClick={() => onUpdateJourney && setEditingStage({ stageId: stage.id, field: 'description', value: stage.description })}
                    className={`text-sm text-gray-500 leading-relaxed px-2 min-h-[60px] flex items-center justify-center group/stagedesc rounded transition-colors ${onUpdateJourney ? 'cursor-pointer hover:bg-indigo-50 hover:text-indigo-900' : ''}`}
                    title={onUpdateJourney ? "Click to edit stage description" : undefined}
                  >
                    <span>{stage.description}</span>
                  </p>
                )}

                {/* Dot on line */}
                <div className="w-4 h-4 bg-indigo-500 rounded-full mx-auto mt-6 ring-4 ring-white shadow-sm"></div>
              </div>

              {/* Swimlane: Touchpoints */}
              <div className="bg-indigo-50/50 rounded-xl p-4 min-h-[140px] border border-indigo-50 hover:border-indigo-100 transition-colors">
                <div className="flex items-center gap-2 mb-3 text-indigo-900 font-semibold text-xs uppercase tracking-wider opacity-70">
                  <MousePointer2 size={14} /> Touchpoints
                </div>
                <div className="flex flex-col gap-2">
                  {stage.touchpoints.map((tp, i) => {
                    const isEditing = editingItem && 
                                      editingItem.stageId === stage.id && 
                                      editingItem.type === 'touchpoints' && 
                                      editingItem.index === i;
                    
                    if (isEditing) {
                      return (
                        <div key={i} className="flex gap-1 items-center bg-white p-1 rounded-lg shadow-sm border border-indigo-300">
                          <input
                            type="text"
                            value={editingItem.value}
                            onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
                            onBlur={() => {
                              if (editingItem.value.trim() === '') {
                                handleDeleteItem(stage.id, 'touchpoints', i);
                              } else {
                                handleUpdateItem(stage.id, 'touchpoints', i, editingItem.value);
                              }
                              setEditingItem(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                if (editingItem.value.trim() === '') {
                                  handleDeleteItem(stage.id, 'touchpoints', i);
                                } else {
                                  handleUpdateItem(stage.id, 'touchpoints', i, editingItem.value);
                                }
                                setEditingItem(null);
                              } else if (e.key === 'Escape') {
                                setEditingItem(null);
                              }
                            }}
                            className="w-full text-sm text-gray-700 px-2 py-0.5 focus:outline-none bg-indigo-50/30 rounded"
                            autoFocus
                          />
                        </div>
                      );
                    }

                    return (
                      <div 
                        key={i} 
                        className="group/item flex justify-between items-center bg-white px-3 py-2 rounded-lg text-sm text-gray-700 shadow-sm border border-indigo-100/50 hover:bg-indigo-50/20 transition-all text-left"
                      >
                        <span 
                          onClick={() => onUpdateJourney && setEditingItem({ stageId: stage.id, type: 'touchpoints', index: i, value: tp })}
                          className={`flex-1 break-words select-text ${onUpdateJourney ? 'cursor-pointer hover:text-indigo-600' : ''}`}
                          title={onUpdateJourney ? "Click to edit" : undefined}
                        >
                          {tp}
                        </span>
                        {onUpdateJourney && (
                          <div className="opacity-0 group-hover/item:opacity-100 flex gap-1 items-center transition-opacity ml-1 flex-shrink-0">
                            <button 
                              type="button"
                              onClick={() => setEditingItem({ stageId: stage.id, type: 'touchpoints', index: i, value: tp })}
                              className="text-gray-400 hover:text-indigo-600 p-0.5"
                              title="Edit touchpoint"
                            >
                              <Edit3 size={12} />
                            </button>
                            <button 
                              type="button"
                              onClick={() => handleDeleteItem(stage.id, 'touchpoints', i)}
                              className="text-gray-400 hover:text-red-600 p-0.5"
                              title="Delete touchpoint"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                  
                  {onUpdateJourney && (
                    <button
                      type="button"
                      onClick={() => handleAddItem(stage.id, 'touchpoints')}
                      className="mt-1 flex items-center justify-center gap-1 py-1.5 border border-dashed border-indigo-300 text-indigo-600 hover:text-indigo-700 hover:border-indigo-400 rounded-lg text-xs font-semibold bg-indigo-50/20 hover:bg-indigo-50 transition-all w-full"
                    >
                      <Plus size={14} /> Add Touchpoint
                    </button>
                  )}
                </div>
              </div>

              {/* Swimlane: Emotions */}
              <div className="flex flex-col items-center justify-center py-4 min-h-[100px] relative">
                <div className="flex items-center gap-2 mb-2 text-gray-400 font-semibold text-xs uppercase tracking-wider opacity-70">
                  <Heart size={14} /> Emotion
                </div>
                <div 
                  onClick={() => onUpdateJourney && setActiveEmotionSelect(activeEmotionSelect === stage.id ? null : stage.id)}
                  className={`flex flex-col items-center group/emotion px-2 py-1 rounded-xl transition-all ${onUpdateJourney ? 'cursor-pointer hover:bg-indigo-50/50' : ''}`}
                  title={onUpdateJourney ? "Click to change emotion" : undefined}
                >
                  <EmotionIcon emotion={stage.emotion} />
                  <div className="mt-2 flex items-center gap-1">
                    <EmotionBadge emotion={stage.emotion} />
                    {onUpdateJourney && (
                      <span className="opacity-0 group-hover/emotion:opacity-100 text-[10px] text-indigo-500 font-normal transition-opacity">
                        (Change)
                      </span>
                    )}
                  </div>
                </div>

                {onUpdateJourney && activeEmotionSelect === stage.id && (
                  <div className="absolute top-[85px] z-30 bg-white border border-gray-200 shadow-xl rounded-xl p-2 grid grid-cols-2 gap-1 w-48 animate-fade-in ring-1 ring-black/5">
                    {Object.values(EmotionType).map((e) => (
                      <button
                        key={e}
                        type="button"
                        onClick={(evt) => {
                          evt.stopPropagation();
                          updateStageInfo(stage.id, { emotion: e });
                          setActiveEmotionSelect(null);
                        }}
                        className={`text-[11px] px-2 py-1.5 rounded-lg text-left hover:bg-slate-100 hover:text-indigo-900 transition-colors flex items-center gap-1.5 ${
                          stage.emotion === e ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-gray-700'
                        }`}
                      >
                        <span className="scale-75 origin-center"><EmotionIcon emotion={e} className="w-5 h-5" /></span>
                        <span>{e}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Swimlane: Pain Points & Opportunities */}
              <div className="flex flex-col gap-3">
                {/* Pain Points */}
                <div className="bg-red-50/50 rounded-xl p-4 border border-red-50 hover:border-red-100 transition-colors">
                  <div className="flex items-center gap-2 mb-2 text-red-800 font-semibold text-xs uppercase tracking-wider opacity-70">
                    <AlertCircle size={14} /> Pain Points
                  </div>
                  <div className="flex flex-col gap-2">
                    {stage.painPoints.length > 0 ? (
                      stage.painPoints.map((pp, i) => {
                        const isEditing = editingItem && 
                                          editingItem.stageId === stage.id && 
                                          editingItem.type === 'painPoints' && 
                                          editingItem.index === i;
                        
                        if (isEditing) {
                          return (
                            <div key={i} className="flex gap-1 items-center bg-white p-1 rounded border border-red-300">
                              <input
                                type="text"
                                value={editingItem.value}
                                onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
                                onBlur={() => {
                                  if (editingItem.value.trim() === '') {
                                    handleDeleteItem(stage.id, 'painPoints', i);
                                  } else {
                                    handleUpdateItem(stage.id, 'painPoints', i, editingItem.value);
                                  }
                                  setEditingItem(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    if (editingItem.value.trim() === '') {
                                      handleDeleteItem(stage.id, 'painPoints', i);
                                    } else {
                                      handleUpdateItem(stage.id, 'painPoints', i, editingItem.value);
                                    }
                                    setEditingItem(null);
                                  } else if (e.key === 'Escape') {
                                    setEditingItem(null);
                                  }
                                }}
                                className="w-full text-xs text-red-700 px-2 py-0.5 focus:outline-none bg-red-50/30 rounded"
                                autoFocus
                              />
                            </div>
                          );
                        }

                        return (
                          <div 
                            key={i} 
                            className="group/item flex justify-between items-center bg-white px-2 py-1.5 rounded text-xs text-red-700 shadow-sm border border-red-100 hover:bg-red-50/20 transition-all text-left"
                          >
                            <span 
                              onClick={() => onUpdateJourney && setEditingItem({ stageId: stage.id, type: 'painPoints', index: i, value: pp })}
                              className={`flex-1 break-words select-text ${onUpdateJourney ? 'cursor-pointer hover:text-red-900' : ''}`}
                              title={onUpdateJourney ? "Click to edit" : undefined}
                            >
                              {pp}
                            </span>
                            {onUpdateJourney && (
                              <div className="opacity-0 group-hover/item:opacity-100 flex gap-1 items-center transition-opacity ml-1 flex-shrink-0">
                                <button 
                                  type="button"
                                  onClick={() => setEditingItem({ stageId: stage.id, type: 'painPoints', index: i, value: pp })}
                                  className="text-gray-400 hover:text-red-500 p-0.5"
                                  title="Edit pain point"
                                >
                                  <Edit3 size={11} />
                                </button>
                                <button 
                                  type="button"
                                  onClick={() => handleDeleteItem(stage.id, 'painPoints', i)}
                                  className="text-gray-400 hover:text-red-800 p-0.5"
                                  title="Delete pain point"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <span className="text-xs text-gray-400 italic mb-1">No major pain points.</span>
                    )}

                    {onUpdateJourney && (
                      <button
                        type="button"
                        onClick={() => handleAddItem(stage.id, 'painPoints')}
                        className="mt-1 flex items-center justify-center gap-1 py-1 px-2 border border-dashed border-red-200 text-red-700 hover:text-red-800 hover:border-red-300 rounded text-xs font-semibold bg-red-50/20 hover:bg-red-50 transition-all w-full"
                      >
                        <Plus size={12} /> Add Pain Point
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Opportunities (Improvements) */}
                <div className="bg-green-50/50 rounded-xl p-4 flex-1 border border-green-50 hover:border-green-100 transition-colors shadow-sm ring-1 ring-green-100/50">
                   <div className="flex items-center gap-2 mb-2 text-green-800 font-semibold text-xs uppercase tracking-wider opacity-70">
                      <Zap size={14} /> Opportunities
                    </div>
                    <div className="flex flex-col gap-2">
                      {stage.opportunities.length > 0 ? (
                        stage.opportunities.map((opp, i) => {
                          const isEditing = editingItem && 
                                            editingItem.stageId === stage.id && 
                                            editingItem.type === 'opportunities' && 
                                            editingItem.index === i;
                          
                          if (isEditing) {
                            return (
                              <div key={i} className="flex gap-1 items-center bg-white p-1 rounded border border-green-300">
                                <input
                                  type="text"
                                  value={editingItem.value}
                                  onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
                                  onBlur={() => {
                                    if (editingItem.value.trim() === '') {
                                      handleDeleteItem(stage.id, 'opportunities', i);
                                    } else {
                                      handleUpdateItem(stage.id, 'opportunities', i, editingItem.value);
                                    }
                                    setEditingItem(null);
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      if (editingItem.value.trim() === '') {
                                        handleDeleteItem(stage.id, 'opportunities', i);
                                      } else {
                                        handleUpdateItem(stage.id, 'opportunities', i, editingItem.value);
                                      }
                                      setEditingItem(null);
                                    } else if (e.key === 'Escape') {
                                      setEditingItem(null);
                                    }
                                  }}
                                  className="w-full text-xs text-green-900 px-2 py-0.5 focus:outline-none bg-green-50/30 rounded"
                                  autoFocus
                                />
                              </div>
                            );
                          }

                          return (
                            <div 
                              key={i} 
                              className="group/item flex justify-between items-start bg-white px-2 py-1.5 rounded text-xs text-green-900 border border-green-100 shadow-sm hover:bg-green-50/20 transition-all text-left"
                            >
                              <span 
                                onClick={() => onUpdateJourney && setEditingItem({ stageId: stage.id, type: 'opportunities', index: i, value: opp })}
                                className={`flex-1 font-medium leading-normal break-words select-text ${onUpdateJourney ? 'cursor-pointer hover:text-green-800' : ''}`}
                                title={onUpdateJourney ? "Click to edit" : undefined}
                              >
                                {opp}
                              </span>
                              {onUpdateJourney && (
                                <div className="opacity-0 group-hover/item:opacity-100 flex gap-1 items-center transition-opacity ml-1 pt-0.5 flex-shrink-0">
                                  <button 
                                    type="button"
                                    onClick={() => setEditingItem({ stageId: stage.id, type: 'opportunities', index: i, value: opp })}
                                    className="text-gray-400 hover:text-green-600 p-0.5"
                                    title="Edit opportunity"
                                  >
                                    <Edit3 size={11} />
                                  </button>
                                  <button 
                                    type="button"
                                    onClick={() => handleDeleteItem(stage.id, 'opportunities', i)}
                                    className="text-gray-400 hover:text-green-800 p-0.5"
                                    title="Delete opportunity"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <span className="text-xs text-gray-400 italic mb-1">No major improvements.</span>
                      )}

                      {onUpdateJourney && (
                        <button
                          type="button"
                          onClick={() => handleAddItem(stage.id, 'opportunities')}
                          className="mt-1 flex items-center justify-center gap-1 py-1 px-2 border border-dashed border-green-200 text-green-700 hover:text-green-800 hover:border-green-300 rounded text-xs font-semibold bg-green-50/20 hover:bg-green-50 transition-all w-full"
                        >
                          <Plus size={12} /> Add Opportunity
                        </button>
                      )}
                    </div>
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
