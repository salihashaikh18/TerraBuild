import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
export default function NotFound(){return <main className="section text-center min-h-[60vh] flex flex-col items-center justify-center"><p className="eyebrow mb-5">404 · Page not found</p><h1 className="section-title">A different path awaits.</h1><p className="text-muted-foreground my-6">The page you requested doesn't exist.</p><Link to="/" className="primary-button"><ArrowLeft size={17}/>Back to TerraBuild</Link></main>;}
