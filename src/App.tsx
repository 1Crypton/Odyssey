import React, { useState, useEffect, useCallback } from 'react';
import { 
  BookOpen, 
  PenTool, 
  ScrollText, 
  Settings, 
  Save, 
  AlertCircle, 
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { Chapter, SpecialNote, Critique } from './types';
import { critiqueChapter } from './lib/gemini';
import { cn } from './lib/utils';

export default function App() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [notes, setNotes] = useState<SpecialNote[]>([]);
  const [currentChapterId, setCurrentChapterId] = useState<string | null>(null);
  const [isCritiquing, setIsCritiquing] = useState(false);
  const [critique, setCritique] = useState<Critique | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const currentChapter = chapters.find(c => c.id === currentChapterId);

  // Load data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [chaptersRes, notesRes] = await Promise.all([
          fetch('/api/chapters'),
          fetch('/api/notes')
        ]);
        const chaptersData = await chaptersRes.json();
        const notesData = await notesRes.json();
        setChapters(chaptersData);
        setNotes(notesData);
        if (chaptersData.length > 0) {
          setCurrentChapterId(chaptersData[0].id);
        }
      } catch (err) {
        toast.error("Failed to load project data.");
      }
    };
    fetchData();
  }, []);

  // Save data
  const saveChapters = async (newChapters: Chapter[]) => {
    try {
      await fetch('/api/chapters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newChapters)
      });
    } catch (err) {
      toast.error("Failed to save chapters.");
    }
  };

  const saveNotes = async (newNotes: SpecialNote[]) => {
    try {
      await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNotes)
      });
    } catch (err) {
      toast.error("Failed to save notes.");
    }
  };

  const updateChapterContent = (content: string) => {
    if (!currentChapterId) return;
    const newChapters = chapters.map(c => 
      c.id === currentChapterId ? { ...c, content, lastModified: Date.now() } : c
    );
    setChapters(newChapters);
    saveChapters(newChapters);
  };

  const addChapter = () => {
    const newChapter: Chapter = {
      id: crypto.randomUUID(),
      title: `Chapter ${chapters.length + 1}`,
      content: '',
      lastModified: Date.now()
    };
    const newChapters = [...chapters, newChapter];
    setChapters(newChapters);
    setCurrentChapterId(newChapter.id);
    saveChapters(newChapters);
    toast.success("New chapter created.");
  };

  const deleteChapter = (id: string) => {
    const newChapters = chapters.filter(c => c.id !== id);
    setChapters(newChapters);
    if (currentChapterId === id) {
      setCurrentChapterId(newChapters[0]?.id || null);
    }
    saveChapters(newChapters);
    toast.success("Chapter deleted.");
  };

  const addNote = (note: Omit<SpecialNote, 'id'>) => {
    const newNote = { ...note, id: crypto.randomUUID() };
    const newNotes = [...notes, newNote];
    setNotes(newNotes);
    saveNotes(newNotes);
    toast.success("Note added to Story Bible.");
  };

  const deleteNote = (id: string) => {
    const newNotes = notes.filter(n => n.id !== id);
    setNotes(newNotes);
    saveNotes(newNotes);
    toast.success("Note removed.");
  };

  const handleCritique = async () => {
    if (!currentChapter || !currentChapter.content.trim()) {
      toast.error("The chapter is empty. Write something first.");
      return;
    }
    setIsCritiquing(true);
    setCritique(null);
    try {
      const result = await critiqueChapter(currentChapter.content, notes);
      setCritique(result);
      toast.success("The Editor has finished the review.");
    } catch (err) {
      toast.error("The Editor is currently unavailable.");
    } finally {
      setIsCritiquing(false);
    }
  };

  return (
    <div className="flex h-screen bg-zinc-50 font-sans overflow-hidden">
      <Toaster position="top-center" />
      
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="bg-zinc-900 text-zinc-400 flex flex-col border-r border-zinc-800"
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-zinc-100 rounded flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-zinc-900" />
          </div>
          <h1 className="text-zinc-100 font-serif font-bold text-xl tracking-tight">Odyssey</h1>
        </div>

        <ScrollArea className="flex-1 px-4">
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2 px-2">
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Chapters</span>
                <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-400 hover:text-zinc-100" onClick={addChapter}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-1">
                {chapters.map(chapter => (
                  <div 
                    key={chapter.id}
                    onClick={() => setCurrentChapterId(chapter.id)}
                    className={cn(
                      "group flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors",
                      currentChapterId === chapter.id ? "bg-zinc-800 text-zinc-100" : "hover:bg-zinc-800/50 hover:text-zinc-300"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 shrink-0" />
                      <span className="truncate text-sm">{chapter.title}</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400"
                      onClick={(e) => { e.stopPropagation(); deleteChapter(chapter.id); }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2 px-2">
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Story Bible</span>
                <NoteDialog onAdd={addNote} />
              </div>
              <div className="space-y-1">
                {notes.map(note => (
                  <div 
                    key={note.id}
                    className="group flex items-center justify-between px-3 py-2 rounded-md text-zinc-400 hover:bg-zinc-800/50 transition-colors"
                  >
                    <div className="flex flex-col gap-0.5 truncate">
                      <span className="text-sm truncate text-zinc-300">{note.title}</span>
                      <span className="text-[10px] uppercase tracking-tighter text-zinc-500">{note.category}</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400"
                      onClick={() => deleteNote(note.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-zinc-800">
          <Button variant="ghost" className="w-full justify-start gap-2 text-zinc-400 hover:text-zinc-100">
            <Settings className="w-4 h-4" />
            <span className="text-sm">Project Settings</span>
          </Button>
        </div>
      </motion.aside>

      {/* Main Editor Area */}
      <main className="flex-1 flex flex-col relative">
        <header className="h-16 border-b border-zinc-200 bg-white flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="text-zinc-500"
            >
              {isSidebarOpen ? <ChevronLeft /> : <ChevronRight />}
            </Button>
            {currentChapter && (
              <div className="flex items-center gap-2">
                <Input 
                  value={currentChapter.title}
                  onChange={(e) => {
                    const newChapters = chapters.map(c => c.id === currentChapterId ? { ...c, title: e.target.value } : c);
                    setChapters(newChapters);
                    saveChapters(newChapters);
                  }}
                  className="border-none shadow-none font-serif font-bold text-lg p-0 h-auto focus-visible:ring-0 w-64"
                />
                <Badge variant="outline" className="text-[10px] font-mono uppercase text-zinc-400">
                  {currentChapter.content.split(/\s+/).filter(Boolean).length} words
                </Badge>
              </div>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Button 
              onClick={handleCritique}
              disabled={isCritiquing}
              className="bg-zinc-900 text-white hover:bg-zinc-800 gap-2"
            >
              {isCritiquing ? (
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                >
                  <Sparkles className="w-4 h-4" />
                </motion.div>
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {isCritiquing ? "Consulting..." : "Consult Editor"}
            </Button>
          </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
          {/* Left Pane: Writing */}
          <div className="flex-1 flex flex-col border-r border-zinc-200 bg-white">
            <Textarea 
              value={currentChapter?.content || ''}
              onChange={(e) => updateChapterContent(e.target.value)}
              placeholder="Begin your odyssey here..."
              className="flex-1 resize-none border-none focus-visible:ring-0 p-12 font-serif text-lg leading-relaxed placeholder:text-zinc-300"
            />
          </div>

          {/* Right Pane: Editor's Desk */}
          <div className="w-[450px] bg-zinc-50 flex flex-col">
            <div className="p-4 border-b border-zinc-200 flex items-center justify-between bg-white">
              <div className="flex items-center gap-2">
                <PenTool className="w-4 h-4 text-zinc-900" />
                <span className="font-bold text-sm uppercase tracking-widest">The Editor's Desk</span>
              </div>
            </div>
            
            <ScrollArea className="flex-1">
              <div className="p-6 space-y-8">
                {!critique && !isCritiquing && (
                  <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-zinc-400" />
                    </div>
                    <div>
                      <h3 className="font-serif font-bold text-zinc-900">Desk is Empty</h3>
                      <p className="text-sm text-zinc-500 max-w-[200px] mx-auto mt-1">
                        Submit your chapter for a ruthless, high-standard critique.
                      </p>
                    </div>
                  </div>
                )}

                {isCritiquing && (
                  <div className="space-y-4 animate-pulse">
                    <div className="h-4 bg-zinc-200 rounded w-3/4" />
                    <div className="h-20 bg-zinc-200 rounded w-full" />
                    <div className="h-4 bg-zinc-200 rounded w-1/2" />
                    <div className="h-32 bg-zinc-200 rounded w-full" />
                  </div>
                )}

                {critique && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                  >
                    {/* Hard Flaws */}
                    <section>
                      <div className="flex items-center gap-2 mb-3">
                        <AlertCircle className="w-4 h-4 text-red-600" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-red-600">Hard Flaws</h3>
                      </div>
                      <ul className="space-y-2">
                        {critique.hardFlaws.map((flaw, i) => (
                          <li key={i} className="text-sm text-zinc-700 pl-4 border-l-2 border-red-200 py-1">
                            {flaw}
                          </li>
                        ))}
                      </ul>
                    </section>

                    <Separator className="bg-zinc-200" />

                    {/* Stylistic Weaknesses */}
                    <section>
                      <div className="flex items-center gap-2 mb-3">
                        <PenTool className="w-4 h-4 text-zinc-900" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-900">Stylistic Weaknesses</h3>
                      </div>
                      <div className="space-y-4">
                        {critique.stylisticWeaknesses.map((item, i) => (
                          <div key={i} className="space-y-1">
                            <p className="text-sm italic text-zinc-500">"{item.quote}"</p>
                            <p className="text-sm font-medium text-zinc-900">→ {item.flaw}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <Separator className="bg-zinc-200" />

                    {/* Super Fan */}
                    <section>
                      <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-4 h-4 text-amber-600" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-amber-600">The 'Super-Fan' View</h3>
                      </div>
                      <p className="text-sm text-zinc-700 leading-relaxed italic">
                        {critique.superFanPerspective}
                      </p>
                    </section>

                    <Separator className="bg-zinc-200" />

                    {/* Webnovel Optimization */}
                    <section>
                      <div className="flex items-center gap-2 mb-3">
                        <ScrollText className="w-4 h-4 text-zinc-900" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-900">Serial Optimization</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-white rounded border border-zinc-200">
                          <span className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">Readability</span>
                          <p className="text-xs text-zinc-700">{critique.webnovelOptimization.mobileReadability}</p>
                        </div>
                        <div className="p-3 bg-white rounded border border-zinc-200">
                          <span className="text-[10px] font-bold uppercase text-zinc-400 block mb-1">Hook</span>
                          <p className="text-xs text-zinc-700">{critique.webnovelOptimization.hookCliffhanger}</p>
                        </div>
                      </div>
                    </section>

                    <Separator className="bg-zinc-200" />

                    {/* Actionable Fixes */}
                    <section className="pb-10">
                      <div className="flex items-center gap-2 mb-3">
                        <Save className="w-4 h-4 text-emerald-600" />
                        <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-600">Actionable Fixes</h3>
                      </div>
                      <ul className="space-y-2">
                        {critique.actionableFixes.map((fix, i) => (
                          <li key={i} className="text-sm text-zinc-700 flex gap-2">
                            <span className="text-emerald-500 font-bold">•</span>
                            {fix}
                          </li>
                        ))}
                      </ul>
                    </section>
                  </motion.div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>
      </main>
    </div>
  );
}

function NoteDialog({ onAdd }: { onAdd: (note: Omit<SpecialNote, 'id'>) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SpecialNote['category']>('Character');
  const [content, setContent] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;
    onAdd({ title, category, content });
    setTitle('');
    setContent('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-400 hover:text-zinc-100" />}>
        <Plus className="w-4 h-4" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-white">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Add to Story Bible</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Magic System Rules" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={(v: any) => setCategory(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Character">Character</SelectItem>
                <SelectItem value="Worldbuilding">Worldbuilding</SelectItem>
                <SelectItem value="Rule">Rule</SelectItem>
                <SelectItem value="Plot">Plot</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea 
              id="content" 
              value={content} 
              onChange={(e) => setContent(e.target.value)} 
              placeholder="Define the rule or trait here..."
              className="h-32"
            />
          </div>
          <Button type="submit" className="w-full bg-zinc-900 text-white hover:bg-zinc-800">Save Note</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
