import { useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { X, UploadCloud, FileType } from 'lucide-react';

interface UploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    userPlan?: 'free' | 'pro' | 'institution';
    bookCount?: number;
}

export default function UploadModal({ isOpen, onClose, onSuccess, userPlan = 'free', bookCount = 0 }: UploadModalProps) {
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const isLimitReached = userPlan === 'free' && bookCount >= 10;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const selectedFile = e.target.files[0];
            const ext = selectedFile.name.split('.').pop()?.toLowerCase();
            if (ext !== 'pdf' && ext !== 'epub') {
                setError('Only PDF and EPUB files are supported.');
                return;
            }
            setFile(selectedFile);
            setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""));
            setError('');
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) { setError('Please select a file first.'); return; }
        setLoading(true);
        setError('');
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not authenticated');
            const ext = file.name.split('.').pop()?.toLowerCase() as 'pdf' | 'epub';
            const fileId = crypto.randomUUID();
            const filePath = `${user.id}/${fileId}.${ext}`;
            const { error: uploadError } = await supabase.storage.from('ebooks').upload(filePath, file);
            if (uploadError) throw uploadError;
            const { error: dbError } = await supabase.from('books').insert({
                user_id: user.id,
                title: title || 'Untitled Book',
                author: author || null,
                format: ext,
                file_path: filePath,
                file_size_bytes: file.size,
            });
            if (dbError) throw dbError;
            onSuccess();
            onClose();
            setFile(null);
            setTitle('');
            setAuthor('');
        } catch (err: any) {
            console.error('Upload Error Handle:', err);
            setError(err.message || 'Failed to upload document');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="border rounded-2xl max-w-md w-full shadow-2xl shadow-black/60 overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
                <div className="flex justify-between items-center px-6 py-5 border-b" style={{ borderColor: 'var(--border-color)' }}>
                    <h2 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>Upload Book</h2>
                    <button onClick={onClose} className="p-1.5 hover:text-white hover:bg-white/5 rounded-xl transition-all" style={{ color: 'var(--text-secondary)' }}>
                        <X className="w-6 h-6" />
                    </button>
                </div>
                {isLimitReached ? (
                    <div className="p-10 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center mx-auto mb-5">
                            <UploadCloud className="w-8 h-8" />
                        </div>
                        <h3 className="font-bold text-xl mb-2" style={{ color: 'var(--text-primary)' }}>Library Limit Reached</h3>
                        <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>You've reached the 10 book limit on the Free plan. Upgrade to Pro for unlimited uploads.</p>
                        <button className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25" onClick={() => {}}>
                            Upgrade to Pro
                        </button>
                    </div>
                ) : (
                    <div className="p-6">
                        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-3 text-sm mb-4">{error}</div>}
                        <form onSubmit={handleUpload} className="space-y-4">
                            {!file ? (
                                <div
                                    className="border-2 border-dashed border-white/10 rounded-2xl p-10 text-center hover:border-blue-500/40 hover:bg-blue-500/4 transition-all cursor-pointer group"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <input type="file" ref={fileInputRef} className="hidden" accept=".pdf,.epub" onChange={handleFileChange} />
                                    <div className="w-14 h-14 border rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:border-blue-500/40 group-hover:bg-blue-500/8 transition-all" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                                        <UploadCloud className="text-slate-500 group-hover:text-blue-400 w-6 h-6 transition-colors" />
                                    </div>
                                    <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>Click to select a file</p>
                                    <p className="text-xs mt-1.5" style={{ color: 'var(--text-secondary)' }}>PDF or EPUB up to 50MB</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex items-center border rounded-xl p-3 gap-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                                        <FileType className="text-blue-400 w-8 h-8 shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{file.name}</p>
                                            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                        </div>
                                        <button type="button" onClick={() => setFile(null)} className="p-1.5 hover:bg-white/8 rounded-lg transition-colors">
                                            <X className="text-slate-500 w-4 h-4" />
                                        </button>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Title</label>
                                        <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border rounded-xl px-4 py-2.5 text-sm focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none" style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Author <span className="text-slate-600 font-normal">(optional)</span></label>
                                        <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full border rounded-xl px-4 py-2.5 text-sm focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none" style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
                                    </div>
                                </div>
                            )}
                            <div className="border-t pt-5 flex justify-end gap-3 mt-6" style={{ borderColor: 'var(--border-color)' }}>
                                <button type="button" onClick={onClose} className="hover:text-white hover:bg-white/5 px-4 py-2.5 rounded-xl text-sm transition-all" style={{ color: 'var(--text-secondary)' }}>Cancel</button>
                                <button type="submit" disabled={!file || loading} className="bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25 flex items-center gap-2">
                                    {loading ? (<><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />Uploading...</>) : 'Save Book'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
