import { MotifType } from '../types/store';

interface MotifArtworkProps {
  motif: MotifType;
  title?: string;
}

export function MotifArtwork({ motif, title }: MotifArtworkProps) {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[#F3ECE0] text-[#875F18] p-6 select-none">
      <svg
        viewBox="0 0 180 180"
        className="w-40 h-40 stroke-[#875F18]"
        fill="none"
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <circle cx="90" cy="90" r="76" strokeDasharray="3 4" opacity="0.55" />
        <circle cx="90" cy="90" r="64" opacity="0.85" />
        {motif === 'lakshmi' && (
          <>
            <path d="M90 36 C105 56, 122 68, 122 92 C122 114, 108 128, 90 134 C72 128, 58 114, 58 92 C58 68, 75 56, 90 36 Z" />
            <circle cx="90" cy="70" r="10" />
            <path d="M72 98 Q90 84 108 98 Q90 116 72 98 Z" />
            <path d="M56 124 Q90 110 124 124" />
            <path d="M68 134 Q90 124 112 134" />
          </>
        )}
        {motif === 'peacock' && (
          <>
            <path d="M90 42 C116 42, 134 62, 134 88 C134 114, 114 134, 90 134 C66 134, 46 114, 46 88" />
            <path d="M90 62 C76 74, 72 94, 84 110 C96 122, 112 112, 114 96 C116 80, 102 68, 90 62 Z" />
            <circle cx="90" cy="52" r="5" />
            <path d="M90 42 L90 30 M76 46 L70 36 M104 46 L110 36" />
          </>
        )}
        {motif === 'mango' && (
          <>
            <path d="M92 42 C118 46, 128 74, 118 104 C108 130, 74 138, 62 118 C52 100, 74 86, 86 72 C94 62, 82 44, 92 42 Z" />
            <path d="M88 64 C98 72, 102 92, 92 108 C84 118, 74 114, 76 102" />
            <circle cx="92" cy="90" r="6" />
          </>
        )}
        {motif === 'lotus' && (
          <>
            <path d="M90 42 C102 64, 104 92, 90 116 C76 92, 78 64, 90 42 Z" />
            <path d="M90 116 C66 106, 52 84, 58 60 C72 72, 84 92, 90 116 Z" />
            <path d="M90 116 C114 106, 128 84, 122 60 C108 72, 96 92, 90 116 Z" />
            <path d="M52 122 Q90 134 128 122" />
          </>
        )}
        {motif === 'coin' && (
          <>
            <circle cx="90" cy="90" r="42" />
            <circle cx="90" cy="90" r="32" strokeDasharray="2 3" />
            <path d="M90 66 L96 84 L114 90 L96 96 L90 114 L84 96 L66 90 L84 84 Z" />
          </>
        )}
        {motif === 'kalash' && (
          <>
            <path d="M72 64 L108 64 L102 76 C116 86, 118 112, 104 128 L76 128 C62 112, 64 86, 78 76 Z" />
            <path d="M82 64 C82 52, 98 52, 98 64" />
            <path d="M90 40 L90 52 M78 46 L84 54 M102 46 L96 54" />
          </>
        )}
      </svg>
      {title && (
        <p className="mt-3 text-xs tracking-wide text-[#66544E] text-center max-w-[20ch]">
          {title}
        </p>
      )}
    </div>
  );
}
