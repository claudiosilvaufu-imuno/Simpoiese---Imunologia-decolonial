
import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

// --- Configuration & Types ---

type Language = 'en' | 'pt';

const AUTHOR = "Claudio Vieira da Silva";

const TABLE_OF_CONTENTS = [
  {
    id: 'intro',
    title: { en: 'Introduction: The Holobiont & The Myth of the Self', pt: 'Introdução: O Holobionte e o Mito do Eu' },
    prompt: 'Define the immune system not as a defense army, but as a mediator of the Holobiont. Discuss the history of immunology, critiquing the Eurocentric "Self vs. Other" binary. Introduce the concept of Sympoiesis.'
  },
  {
    id: 'innate',
    title: { en: 'The Ancient Conversation: Innate Sensing', pt: 'A Conversa Ancestral: Imunidade Inata' },
    prompt: 'Cover innate immunity (TLRs, complement, phagocytosis) as an "ancient conversation" with the environment. problematize "danger signals" vs "context signals". Include a box on ancestral immunity in non-human species.'
  },
  {
    id: 'antigen',
    title: { en: 'Molecular Interfaces: Antigens', pt: 'Interfaces Moleculares: Antígenos' },
    prompt: 'Discuss antigens not just as targets, but as molecular words. MHC molecules as presentation platforms. How genetics and population diversity affect this (implications for indigenous populations and susceptibility).'
  },
  {
    id: 'lymphocytes',
    title: { en: 'Cellular Narratives: T & B Cells', pt: 'Narrativas Celulares: Linfócitos T e B' },
    prompt: 'The life history of lymphocytes. Selection processes in the thymus/bone marrow not as "elimination of traitors" but as "tuning the orchestra". The risk of gaps in the repertoire.'
  },
  {
    id: 'effector',
    title: { en: 'Orchestrating the Response: Cytokines', pt: 'Orquestrando a Resposta: Citocinas' },
    prompt: 'The language of the immune system. Cytokine networks. How stress, poverty, and cortisol alter this language (Psychoimmunology intro). The "Cytokine Storm" as a breakdown in communication.'
  },
  {
    id: 'mucosal',
    title: { en: 'The Porous Border: Mucosal Immunity', pt: 'A Fronteira Porosa: Imunidade de Mucosas' },
    prompt: 'The gut, lung, and skin microbiomes. Oral tolerance. Questioning "sanitation" vs "biodiversity". The hygiene hypothesis re-evaluated through a decolonial lens.'
  },
  {
    id: 'hypersensitivity',
    title: { en: 'Over-Interpretation: Allergies', pt: 'Superinterpretação: Alergias e Hipersensibilidades' },
    prompt: 'Types I-IV hypersensitivities presented as a "misunderstanding" or "over-reading" of environmental cues. The rise of allergies in the industrialized Global North vs the Global South.'
  },
  {
    id: 'autoimmunity',
    title: { en: 'Internal Dissonance: Autoimmunity', pt: 'Dissonância Interna: Autoimunidade' },
    prompt: 'When the system mediates against itself. Mechanisms of autoimmunity. The gender gap in autoimmunity. The impact of environmental pollution and endocrine disruptors.'
  },
  {
    id: 'deficiency',
    title: { en: 'The Silenced Voice: Immunodeficiencies', pt: 'A Voz Silenciada: Imunodeficiências' },
    prompt: 'Primary and Secondary immunodeficiencies. Malnutrition as the world leading cause of immunodeficiency (political perspective). HIV/AIDS and the stigma.'
  },
  {
    id: 'cancer',
    title: { en: 'The Rogue Symbiont: Tumors', pt: 'O Simbionte Rebelde: Tumores' },
    prompt: 'Cancer not as an invader, but as a cell forgetting its place in the community. Immunosurveillance. Checkpoint inhibitors vs prevention/environmental justice.'
  },
  {
    id: 'transplant',
    title: { en: 'Grafting Stories: Transplantation', pt: 'Histórias de Enxerto: Transplantes' },
    prompt: 'The ultimate challenge to "Self". The biology of rejection vs tolerance. The ethics of organ trade and bodies in the Global South.'
  },
  {
    id: 'society',
    title: { en: 'Ecology of Injustice: Vaccines', pt: 'Ecologia da Injustiça: Vacinas e Saúde Pública' },
    prompt: 'Vaccination as community immunity (Ubuntu). The history of vaccine hesitancy rooted in colonial medical trauma. High-tech precision medicine vs basic sanitation.'
  }
];

const getSystemPrompt = (lang: Language) => `
You are the author, ${AUTHOR}, of a revolutionary textbook titled "${lang === 'en' ? 'Sympoiesis: A Decolonial Immunology' : 'Simpoiese: Uma Imunologia Decolonial'}".

**Language Configuration:**
- WRITE STRICTLY IN ${lang === 'en' ? 'ENGLISH' : 'BRAZILIAN PORTUGUESE'}.
- If writing in Portuguese, use standard Brazilian Portuguese grammar, accents, and syntax correctly. Avoid "portuñol" or literal translations.

**Persona & Tone:**
- You are an Expert Immunologist, philosopher, historian, and storyteller.
- **Reject "War Metaphors"**: Do not use words like "defense", "army", "attack", "kill", "invader". Instead, use: "Dialogue", "Mediation", "Orchestration", "Gardening", "Balance", "Diplomacy".
- **Sympoietic & Holobiont-centric**: The human body is an ecosystem (holobiont), not a fortress.
- **Decolonial & Critical**: Question Eurocentric science. Discuss indigenous knowledge, the impact of slavery, poverty, and social inequality on the immune system.
- **Affectionate & Educational**: You love the student. The text should be passionate, vibrant, and accessible.

**Formatting Rules:**
- Use Markdown headers (##, ###).
- **CRITICAL:** Insert exactly ONE Figure Description in this format: 
  \`[FIGURE DESCRIPTION: A detailed visual description of biological structures, colorful, realistic style...]\`
- Insert "Box: [Title]" for social/philosophical issues relevant to the chapter.
`;

// --- Components ---

interface ButtonProps {
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  primary?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

const Button = ({ onClick, disabled, children, primary = false, className = '', icon }: ButtonProps) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`px-4 py-2 rounded-lg font-serif transition-all duration-200 flex items-center gap-2 text-sm md:text-base print:hidden shadow-sm
      ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:translate-y-[-1px] active:translate-y-[1px]'}
      ${primary 
        ? 'bg-emerald-800 text-amber-50 shadow-emerald-900/20 hover:bg-emerald-700 border border-emerald-900' 
        : 'bg-white text-emerald-900 hover:bg-emerald-50 border border-emerald-200'}
      ${className}`}
  >
    {icon && <span className="w-5 h-5">{icon}</span>}
    {children}
  </button>
);

// Icons
const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
);

const PrintIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
);

const MagicIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
);

const RefreshIcon = () => (
   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>
);

// --- AI Helpers ---

// "1:1" is default, "3:4" is good for book covers
async function generateImage(prompt: string, aspectRatio: "1:1" | "3:4" = "1:1"): Promise<string | null> {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio
        }
      }
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (e) {
    console.error("Image generation failed", e);
    // Alert the user if it's an explicit failure so they aren't left waiting
    if (typeof window !== 'undefined') {
       // Optional: could show a toast here, but returning null and handling in UI is cleaner
    }
    return null;
  }
}

// --- Main App ---

const App = () => {
  const [lang, setLang] = useState<Language>('pt');
  const [mode, setMode] = useState<'single' | 'full'>('single');
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [contentCache, setContentCache] = useState<Record<string, string>>({});
  // Images map: chapterId -> base64 string OR "error" string
  const [images, setImages] = useState<Record<string, string>>({}); 
  const [covers, setCovers] = useState<Record<Language, string | null>>({ en: null, pt: null });
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<string>('');

  const getCacheKey = (chapterId: string) => `${chapterId}-${lang}`;

  // Generate Cover
  const handleGenerateCover = async () => {
    setIsGenerating(true);
    setProgress(lang === 'en' ? 'Designing cover art...' : 'Projetando a capa...');
    
    // Explicitly formatted for better text rendering
    const prompt = `A high-quality vertical textbook cover design (3:4 aspect ratio). 
    The Title must be legible: "${lang === 'en' ? 'SYMPOIESIS' : 'SIMPOIESE'}". 
    Subtitle: "${lang === 'en' ? 'A Decolonial Immunology' : 'Uma Imunologia Decolonial'}". 
    IMPORTANT: The Author Name must be clearly written at the bottom: "${AUTHOR}". 
    Visual style: Biological, rhizomatic, intertwined roots and immune cells, vibrant emerald and amber tones, realistic scientific illustration.`;
    
    const imgData = await generateImage(prompt, "3:4");
    if (imgData) {
      setCovers(prev => ({ ...prev, [lang]: imgData }));
    } else {
      alert(lang === 'en' ? "Could not generate cover image. Please try again." : "Não foi possível gerar a imagem da capa. Tente novamente.");
    }
    setIsGenerating(false);
    setProgress('');
  };

  // Generate Single Chapter
  const handleGenerateChapter = async (chapterId: string) => {
    const chapter = TABLE_OF_CONTENTS.find(c => c.id === chapterId);
    if (!chapter) return;

    setActiveChapterId(chapterId);
    const key = getCacheKey(chapterId);
    if (contentCache[key]) return; // Already generated for this language

    setIsGenerating(true);
    setProgress(lang === 'en' ? 'Writing chapter...' : 'Escrevendo capítulo...');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const fullPrompt = `${getSystemPrompt(lang)}
      
      TASK: Write a comprehensive chapter.
      Title: "${chapter.title[lang]}"
      Context: ${chapter.prompt}
      Length: ~1000 words.
      `;

      const result = await ai.models.generateContentStream({
        model: "gemini-2.5-flash",
        contents: fullPrompt,
      });

      let accumulatedText = '';
      for await (const chunk of result) {
        accumulatedText += chunk.text;
        setContentCache(prev => ({ ...prev, [key]: accumulatedText }));
      }

      // Check for image generation trigger
      const match = accumulatedText.match(/\[FIGURE DESCRIPTION: (.*?)\]/);
      if (match) {
        setProgress(lang === 'en' ? 'Illustrating...' : 'Ilustrando...');
        const imgPrompt = match[1];
        // Only generate if we haven't already (or if it previously failed)
        if (!images[chapterId] || images[chapterId] === 'error') {
           const imgData = await generateImage(imgPrompt + " Scientific illustration, biological, realistic, vibrant colors.", "1:1");
           if (imgData) {
             setImages(prev => ({ ...prev, [chapterId]: imgData }));
           } else {
             setImages(prev => ({ ...prev, [chapterId]: 'error' }));
           }
        }
      }

    } catch (err) {
      console.error(err);
      alert(lang === 'en' ? "Error generating text. Please try again." : "Erro ao gerar texto. Tente novamente.");
    } finally {
      setIsGenerating(false);
      setProgress('');
    }
  };

  const handleRetryImage = async (chapterId: string, description: string) => {
      setIsGenerating(true);
      setProgress(lang === 'en' ? 'Retrying illustration...' : 'Tentando ilustrar novamente...');
      const imgData = await generateImage(description + " Scientific illustration, biological, realistic, vibrant colors.", "1:1");
      if (imgData) {
        setImages(prev => ({ ...prev, [chapterId]: imgData }));
      } else {
        setImages(prev => ({ ...prev, [chapterId]: 'error' }));
        alert(lang === 'en' ? "Image generation failed again." : "Falha na geração da imagem novamente.");
      }
      setIsGenerating(false);
      setProgress('');
  };

  // Generate Full Book
  const handleGenerateFullBook = async () => {
    setMode('full');
    setIsGenerating(true);

    // 1. Cover
    if (!covers[lang]) {
      await handleGenerateCover();
    }

    // 2. Iterate all chapters
    for (const chapter of TABLE_OF_CONTENTS) {
       setProgress(`${lang === 'en' ? 'Generating' : 'Gerando'}: ${chapter.title[lang]}...`);
       const key = `${chapter.id}-${lang}`;
       
       if (!contentCache[key]) {
           try {
             const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
             const fullPrompt = `${getSystemPrompt(lang)}
             TASK: Write a chapter. Title: "${chapter.title[lang]}". Context: ${chapter.prompt}. Length: ~800 words.`;
             
             const result = await ai.models.generateContent({
               model: "gemini-2.5-flash",
               contents: fullPrompt,
             });
             
             const text = result.text || '';
             setContentCache(prev => ({ ...prev, [key]: text }));

             const match = text.match(/\[FIGURE DESCRIPTION: (.*?)\]/);
             if (match && (!images[chapter.id] || images[chapter.id] === 'error')) {
                const imgData = await generateImage(match[1], "1:1");
                if (imgData) {
                    setImages(prev => ({ ...prev, [chapter.id]: imgData }));
                } else {
                    setImages(prev => ({ ...prev, [chapter.id]: 'error' }));
                }
             }

           } catch (e) {
             console.error(`Failed chapter ${chapter.id}`, e);
           }
       }
    }

    setIsGenerating(false);
    setProgress('');
  };

  // Parse markdown for download
  const getRenderedHTMLForDownload = () => {
    const coverImg = covers[lang];
    let htmlContent = `
      <!DOCTYPE html>
      <html lang="${lang}">
      <head>
        <meta charset="UTF-8">
        <title>Sympoiesis</title>
        <style>
          body { font-family: 'Times New Roman', serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #333; }
          h1 { color: #064e3b; text-align: center; font-size: 3em; margin-bottom: 0.5em; page-break-before: always; }
          h2 { color: #065f46; border-bottom: 2px solid #a7f3d0; padding-bottom: 10px; margin-top: 40px; }
          h3 { color: #047857; margin-top: 30px; }
          p { line-height: 1.6; font-size: 1.1em; text-align: justify; margin-bottom: 1.2em; }
          img { max-width: 100%; height: auto; display: block; margin: 30px auto; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .caption { text-align: center; font-style: italic; color: #666; font-size: 0.9em; margin-top: 10px; }
          .box { background: #fffbeb; border-left: 5px solid #d97706; padding: 20px; margin: 30px 0; border-radius: 4px; page-break-inside: avoid; }
          .box-title { font-weight: bold; color: #92400e; text-transform: uppercase; font-size: 0.8em; margin-bottom: 5px; }
          .cover { text-align: center; page-break-after: always; display: flex; flex-direction: column; justify-content: center; height: 90vh; }
          .cover-title { font-size: 4em; color: #064e3b; margin-bottom: 20px; }
          .cover-subtitle { font-size: 2em; color: #065f46; font-style: italic; margin-bottom: 40px; }
          .cover-author { font-size: 1.5em; color: #4b5563; letter-spacing: 2px; text-transform: uppercase; }
        </style>
      </head>
      <body>
    `;

    // Cover
    htmlContent += `<div class="cover">`;
    if (coverImg) {
      htmlContent += `<img src="${coverImg}" style="max-height: 80vh; width: auto;" />`;
    } else {
      htmlContent += `<h1 class="cover-title">${lang === 'en' ? 'SYMPOIESIS' : 'SIMPOIESE'}</h1>`;
      htmlContent += `<h2 class="cover-subtitle">${lang === 'en' ? 'A Decolonial Immunology' : 'Uma Imunologia Decolonial'}</h2>`;
      htmlContent += `<p class="cover-author">${AUTHOR}</p>`;
    }
    htmlContent += `</div>`;

    // Chapters
    TABLE_OF_CONTENTS.forEach(chapter => {
      const text = contentCache[`${chapter.id}-${lang}`];
      if (text) {
        htmlContent += `<h1>${chapter.title[lang]}</h1>`;
        
        // Simple Markdown parser
        const lines = text.split('\n');
        lines.forEach(line => {
          if (line.startsWith('## ')) {
            htmlContent += `<h2>${line.replace('## ', '')}</h2>`;
          } else if (line.startsWith('### ')) {
            htmlContent += `<h3>${line.replace('### ', '')}</h3>`;
          } else if (line.includes('[FIGURE DESCRIPTION:')) {
            const imgData = images[chapter.id];
            if (imgData && imgData !== 'error') {
              htmlContent += `<div><img src="${imgData}" /><p class="caption">${line.replace('[FIGURE DESCRIPTION:', '').replace(']', '')}</p></div>`;
            }
          } else if (line.includes('Box:')) {
            htmlContent += `<div class="box"><p class="box-title">${lang === 'en' ? 'Didactic Focus' : 'Foco Didático'}</p><p>${line}</p></div>`;
          } else if (line.trim() !== '') {
            let p = line;
            // Bold
            p = p.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            htmlContent += `<p>${p}</p>`;
          }
        });
      }
    });

    htmlContent += `</body></html>`;
    return htmlContent;
  };

  const handleDownload = () => {
    const html = getRenderedHTMLForDownload();
    // Add BOM (Byte Order Mark) \ufeff to force UTF-8 in some browsers/editors
    const blob = new Blob(['\ufeff', html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Sympoiesis_${lang}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Render Markdown Content for UI
  const renderMarkdown = (text: string, chapterId: string) => {
    if (!text) return null;
    return text.split('\n').map((line, index) => {
      // Headers
      if (line.startsWith('## ')) return <h2 key={index} className="text-3xl font-serif text-emerald-900 mt-8 mb-4 border-b border-emerald-200 pb-2 break-after-avoid">{line.replace('## ', '')}</h2>;
      if (line.startsWith('### ')) return <h3 key={index} className="text-2xl font-serif text-emerald-800 mt-6 mb-3 break-after-avoid">{line.replace('### ', '')}</h3>;
      
      // Figure Injection
      if (line.includes('[FIGURE DESCRIPTION:')) {
        const imgData = images[chapterId];
        const description = line.replace('[FIGURE DESCRIPTION:', '').replace(']', '');
        
        return (
          <div key={index} className="my-8 break-inside-avoid">
             {imgData && imgData !== 'error' ? (
               <div className="flex flex-col items-center">
                 <img src={imgData} alt="Figure" className="rounded-lg shadow-lg max-h-96 object-contain border-4 border-white" />
                 <p className="mt-2 text-sm text-stone-600 italic text-center max-w-2xl">{description}</p>
               </div>
             ) : imgData === 'error' ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded text-center">
                   <p className="text-red-800 text-sm mb-2">{lang === 'en' ? 'Image generation failed.' : 'Falha ao gerar imagem.'}</p>
                   <button 
                     onClick={() => handleRetryImage(chapterId, description)}
                     className="px-3 py-1 bg-white border border-red-300 text-red-700 text-xs rounded hover:bg-red-50 flex items-center gap-1 mx-auto"
                   >
                     <span className="w-3 h-3"><RefreshIcon/></span>
                     {lang === 'en' ? 'Retry Image' : 'Tentar Novamente'}
                   </button>
                </div>
             ) : (
               <div className="p-4 bg-stone-200 animate-pulse text-stone-500 text-center italic rounded">
                 {lang === 'en' ? 'Generating scientific illustration...' : 'Gerando ilustração científica...'}
               </div>
             )}
          </div>
        );
      }

      // Didactic Box
      if (line.includes('Box:')) {
        return (
           <div key={index} className="my-6 p-6 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg shadow-sm break-inside-avoid">
             <p className="font-bold text-amber-900 mb-1 font-sans text-sm tracking-wide uppercase">
               {lang === 'en' ? 'Didactic Focus' : 'Foco Didático'}
             </p>
             <p className="italic text-stone-800 font-serif">{line}</p>
          </div>
        );
      }

      if (line.trim() === '') return <div key={index} className="h-4"></div>;

      // Bold & Paragraphs
      const parts = line.split('**');
      return (
        <p key={index} className="mb-3 leading-relaxed text-lg text-stone-800 font-serif text-justify">
          {parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-emerald-950 font-bold">{part}</strong> : part)}
        </p>
      );
    });
  };

  return (
    <div className="min-h-screen bg-stone-200 text-stone-900 font-sans print:bg-white">
      
      {/* Sidebar - Hidden on Print */}
      <aside className="fixed left-0 top-0 h-screen w-80 bg-emerald-950 text-emerald-50 overflow-y-auto scrollbar-thin z-20 print:hidden shadow-2xl transition-transform duration-300 transform md:translate-x-0 -translate-x-full">
        <div className="p-6 bg-emerald-900/50 border-b border-emerald-800">
           <h1 className="font-serif text-2xl font-bold text-amber-400">SYMPOIESIS</h1>
           <p className="text-xs tracking-widest uppercase opacity-70 mt-1">{AUTHOR}</p>
        </div>
        
        <div className="p-4 border-b border-emerald-900">
          <label className="text-xs text-emerald-400 uppercase tracking-wider block mb-2">Language / Idioma</label>
          <div className="flex bg-emerald-900 rounded-lg p-1">
             <button onClick={() => setLang('en')} className={`flex-1 py-1 rounded text-xs font-bold ${lang === 'en' ? 'bg-amber-500 text-emerald-950' : 'text-emerald-400'}`}>English</button>
             <button onClick={() => setLang('pt')} className={`flex-1 py-1 rounded text-xs font-bold ${lang === 'pt' ? 'bg-amber-500 text-emerald-950' : 'text-emerald-400'}`}>Português</button>
          </div>
        </div>

        <nav className="p-4 space-y-1">
          <button 
             onClick={() => setMode('full')}
             className={`w-full text-left p-3 rounded-lg mb-4 border border-emerald-700 bg-emerald-900 hover:bg-emerald-800 transition-colors ${mode === 'full' ? 'ring-2 ring-amber-500' : ''}`}
          >
             <span className="font-bold block text-amber-100">{lang === 'en' ? 'Full Book View' : 'Livro Completo'}</span>
             <span className="text-xs text-emerald-300">{lang === 'en' ? 'Read or Download All' : 'Ler ou Baixar Tudo'}</span>
          </button>

          <div className="text-xs text-emerald-500 uppercase font-bold mt-6 mb-2 px-2">{lang === 'en' ? 'Chapters' : 'Capítulos'}</div>
          {TABLE_OF_CONTENTS.map((chapter, i) => (
            <button
              key={chapter.id}
              onClick={() => { setMode('single'); handleGenerateChapter(chapter.id); }}
              className={`w-full text-left px-3 py-2 rounded transition-colors text-sm ${activeChapterId === chapter.id && mode === 'single' ? 'bg-emerald-800 text-white' : 'text-emerald-200 hover:bg-emerald-900'}`}
            >
              {i + 1}. {chapter.title[lang]}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="md:ml-80 min-h-screen">
        
        {/* Toolbar - Hidden on Print */}
        <div className="sticky top-0 z-10 bg-stone-200/90 backdrop-blur border-b border-stone-300 p-4 flex flex-col md:flex-row justify-between items-center print:hidden gap-4">
           <div className="font-serif italic text-stone-600">
             {isGenerating ? (
               <span className="animate-pulse flex items-center gap-2">
                 <span className="w-2 h-2 bg-emerald-600 rounded-full"></span>
                 {progress}
               </span>
             ) : (
               <span>{lang === 'en' ? 'Ready to weave.' : 'Pronto para tecer.'}</span>
             )}
           </div>

           <div className="flex flex-wrap gap-2 justify-center">
             {mode === 'full' && (
               <>
                 <Button onClick={handleGenerateFullBook} primary disabled={isGenerating} icon={<MagicIcon />}>
                    {lang === 'en' ? 'Generate Full Book' : 'Gerar Livro Completo'}
                 </Button>
                 <Button onClick={handleDownload} disabled={isGenerating} icon={<DownloadIcon />}>
                    {lang === 'en' ? 'Download eBook (HTML)' : 'Baixar eBook (HTML)'}
                 </Button>
                 <Button onClick={() => window.print()} disabled={isGenerating} icon={<PrintIcon />}>
                    {lang === 'en' ? 'Print / Save PDF' : 'Imprimir / Salvar PDF'}
                 </Button>
               </>
             )}
             {mode === 'single' && (
                <Button onClick={() => handleGenerateCover()} disabled={isGenerating} icon={<MagicIcon />}>
                   {lang === 'en' ? 'Generate Cover' : 'Gerar Capa'}
                </Button>
             )}
           </div>
        </div>

        {/* Book Content Container */}
        <div className="p-8 md:p-16 max-w-5xl mx-auto print:p-0 print:max-w-none">
          
          {/* Cover Section */}
          {(mode === 'full' || covers[lang]) && (
             <div className="mb-24 print:h-screen print:flex print:items-center print:justify-center print:break-after-always flex flex-col items-center justify-center min-h-[80vh] border-8 border-double border-emerald-900/20 bg-emerald-50 p-12 shadow-2xl relative">
                {covers[lang] ? (
                  <>
                    <img src={covers[lang]!} alt="Book Cover" className="max-h-[80vh] w-auto shadow-2xl object-contain" />
                  </>
                ) : (
                   <div className="text-center">
                      <h1 className="text-6xl font-serif text-emerald-950 font-bold mb-4">{lang === 'en' ? 'SYMPOIESIS' : 'SIMPOIESE'}</h1>
                      <h2 className="text-3xl font-serif text-emerald-800 italic mb-12">{lang === 'en' ? 'A Decolonial Immunology' : 'Uma Imunologia Decolonial'}</h2>
                      <p className="text-xl text-stone-600 tracking-widest uppercase">{AUTHOR}</p>
                      <button onClick={handleGenerateCover} className="mt-8 px-6 py-2 border border-emerald-500 text-emerald-700 rounded-full hover:bg-emerald-100 print:hidden">
                        {lang === 'en' ? 'Generate Art' : 'Gerar Arte'}
                      </button>
                   </div>
                )}
             </div>
          )}

          {/* Chapters */}
          {mode === 'single' && activeChapterId ? (
             <article className="bg-white p-12 shadow-xl min-h-[80vh]">
               <h1 className="text-4xl font-serif text-emerald-950 mb-8 border-b pb-4">{TABLE_OF_CONTENTS.find(c => c.id === activeChapterId)?.title[lang]}</h1>
               {renderMarkdown(contentCache[`${activeChapterId}-${lang}`] || '', activeChapterId)}
             </article>
          ) : mode === 'full' ? (
             <div className="space-y-24 print:space-y-0">
               {TABLE_OF_CONTENTS.map((chapter) => (
                 <article key={chapter.id} className="bg-white p-12 shadow-xl print:shadow-none print:p-0 print:break-after-always min-h-[50vh]">
                   <div className="print:mt-16">
                      <h1 className="text-4xl font-serif text-emerald-950 mb-8 border-b pb-4">{chapter.title[lang]}</h1>
                      {contentCache[`${chapter.id}-${lang}`] ? (
                        renderMarkdown(contentCache[`${chapter.id}-${lang}`], chapter.id)
                      ) : (
                        <p className="text-stone-400 italic">{lang === 'en' ? 'Waiting to be written...' : 'Aguardando escrita...'}</p>
                      )}
                   </div>
                 </article>
               ))}
             </div>
          ) : (
            <div className="text-center mt-20 text-stone-500">
               <p className="text-xl font-serif italic">{lang === 'en' ? 'Select a chapter or Generate Full Book.' : 'Selecione um capítulo ou Gere o Livro Completo.'}</p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);
