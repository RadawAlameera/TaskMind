import type { ReactNode } from 'react';
import { Layers } from 'lucide-react';

export function AuthLayout({ children }: { children: ReactNode }) {
 return <main className="min-h-screen bg-[#f8f8f7] flex flex-col items-center justify-center gap-7 px-4 py-10">
   <div className="flex items-center gap-2.5 font-semibold tracking-tight text-[22px]">
    <span className="grid place-items-center w-9 h-9 rounded-[10px] bg-[#282826] text-white"><Layers size={23}/></span>
    TaskMind
   </div>
   <div className="w-full max-w-[452px] tm-fade-in">{children}</div>
 </main>
}
