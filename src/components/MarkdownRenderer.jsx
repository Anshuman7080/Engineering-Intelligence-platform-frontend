import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export function MarkdownRenderer({ content }) {
  if (!content) return null;


  const parts = content.split("```");

  return (
    <div className="space-y-4 text-gray-200 leading-relaxed text-sm sm:text-base">
      {parts.map((part, index) => {
        const isCodeBlock = index % 2 === 1;

        if (isCodeBlock) {
        
          const lines = part.split("\n");
          const language = lines[0].trim() || "code";
          const code = lines.slice(1).join("\n").replace(/\n$/, "");

          return <CodeBlock key={index} language={language} code={code} />;
        } else {
          return <TextSection key={index} text={part} />;
        }
      })}
    </div>
  );
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy code:", err);
    }
  };

  return (
    <div className="relative my-4 border border-[#2e303a] rounded-lg overflow-hidden bg-[#0d0e12] font-mono text-xs sm:text-sm">
      
      <div className="flex items-center justify-between px-4 py-1.5 bg-[#16171d] border-b border-[#2e303a] text-gray-400 select-none">
        <span className="text-xs font-semibold uppercase">{language}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-[#20222f] hover:text-gray-200 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check size={13} className="text-emerald-500" />
              <span className="text-xs text-emerald-500 font-medium">Copied!</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span className="text-xs">Copy</span>
            </>
          )}
        </button>
      </div>

    
      <div className="p-4 overflow-x-auto scrollbar-thin">
        <pre className="text-gray-300">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}

function TextSection({ text }) {
  if (!text) return null;

 
  const paragraphs = text.split("\n\n");

  return (
    <>
      {paragraphs.map((para, pIdx) => {
        const trimmed = para.trim();
        if (!trimmed) return null;

     
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={pIdx} className="text-md sm:text-lg font-bold text-gray-100 mt-4 mb-2">
              {parseInlineMarkdown(trimmed.replace(/^### /, ""))}
            </h4>
          );
        }
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={pIdx} className="text-lg sm:text-xl font-bold text-gray-100 mt-5 mb-2.5">
              {parseInlineMarkdown(trimmed.replace(/^## /, ""))}
            </h3>
          );
        }
        if (trimmed.startsWith("# ")) {
          return (
            <h2 key={pIdx} className="text-xl sm:text-2xl font-black text-gray-100 mt-6 mb-3">
              {parseInlineMarkdown(trimmed.replace(/^# /, ""))}
            </h2>
          );
        }

    
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          const items = trimmed.split(/\n[-*]\s+/);
          return (
            <ul key={pIdx} className="list-disc list-inside space-y-1.5 my-3 pl-2">
              {items.map((item, iIdx) => {
                let cleanItem = item;
                if (iIdx === 0) {
                  cleanItem = item.replace(/^[-*]\s+/, "");
                }
                return (
                  <li key={iIdx} className="text-gray-300">
                    {parseInlineMarkdown(cleanItem)}
                  </li>
                );
              })}
            </ul>
          );
        }

       
        if (/^\d+\.\s+/.test(trimmed)) {
          const items = trimmed.split(/\n\d+\.\s+/);
          return (
            <ol key={pIdx} className="list-decimal list-inside space-y-1.5 my-3 pl-2">
              {items.map((item, iIdx) => {
                let cleanItem = item;
                if (iIdx === 0) {
                  cleanItem = item.replace(/^\d+\.\s+/, "");
                }
                return (
                  <li key={iIdx} className="text-gray-300">
                    {parseInlineMarkdown(cleanItem)}
                  </li>
                );
              })}
            </ol>
          );
        }

     
        return (
          <p key={pIdx} className="my-2.5 text-gray-300 leading-relaxed">
            {parseInlineMarkdown(trimmed)}
          </p>
        );
      })}
    </>
  );
}


function parseInlineMarkdown(text) {
  if (!text) return "";


  const codeParts = text.split("`");
  
  return codeParts.map((part, index) => {
    const isInlineCode = index % 2 === 1;

    if (isInlineCode) {
      return (
        <code key={index} className="px-1.5 py-0.5 rounded bg-[#1e202a] text-purple-300 font-mono text-xs sm:text-sm border border-[#2e303a]">
          {part}
        </code>
      );
    }


    let elements = [part];


    const boldRegex = /\*\*(.*?)\*\*/g;
    const segments = [];
    let lastIndex = 0;
    let match;

    while ((match = boldRegex.exec(part)) !== null) {
     
      if (match.index > lastIndex) {
        segments.push(part.substring(lastIndex, match.index));
      }
    
      segments.push(
        <strong key={match.index} className="font-bold text-gray-100">
          {match[1]}
        </strong>
      );
      lastIndex = boldRegex.lastIndex;
    }

    if (lastIndex < part.length) {
      segments.push(part.substring(lastIndex));
    }

    return segments.length > 0 ? (
      <span key={index}>{segments}</span>
    ) : (
      part
    );
  });
}

export default MarkdownRenderer;
