import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Search, 
  Package, 
  MousePointer2, 
  Users, 
  Settings, 
  Play, 
  Activity,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Terminal,
  Plus,
  ArrowRight,
  Zap,
  Compass,
  TrendingUp,
  Flame,
  FileText,
  ShoppingCart,
  CheckCircle,
  XCircle,
  Layers,
  Megaphone,
  Video,
  Image as ImageIcon,
  Tv
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ReactMarkdown from 'react-markdown';
import { agents } from './lib/gemini';
import { supabase } from './lib/supabase';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type AgentStatus = 'idle' | 'working' | 'done' | 'error';

interface LogEntry {
  id: string;
  timestamp: string;
  agent: string;
  message: string;
  status: 'info' | 'success' | 'error';
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedResearchId, setSelectedResearchId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [previewProduct, setPreviewProduct] = useState<any | null>(null);
  const [previewStep, setPreviewStep] = useState<'optin' | 'sales' | 'upsell' | 'downsell' | 'thanks'>('optin');
  
  const [niche, setNiche] = useState('');
  const [status, setStatus] = useState<Record<string, AgentStatus>>({
    cazador: 'idle',
    investigador: 'idle',
    creador: 'idle',
    anunciante: 'idle',
    tecnico: 'idle',
    operativo: 'idle',
  });
  
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [tendencias, setTendencias] = useState<any[]>([]);
  
  // Listas de datos con muestras iniciales
  const [investigaciones, setInvestigaciones] = useState<any[]>([
    {
      id: 'sample-inv-1',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      nicho: 'Yoga para Programadores con Dolor de Espalda',
      avatar: 'Programadores y profesionales tech de 25-45 años que pasan más de 8 horas sentados frente al ordenador. Sufren de sedentarismo y mala postura.',
      dolores: [
        'Dolor lumbar crónico por mala postura',
        'Tensión cervical y dolores de cabeza tensionales',
        'Falta de flexibilidad y movilidad general'
      ],
      metodos_fallidos: [
        'Sillas ergonómicas de $500 que no quitan el dolor',
        'Ir al gimnasio 1 hora (no tienen tiempo)',
        'Masajes ocasionales (solución temporal)'
      ],
      vehiculo_nuevo: 'La "Descompresión Activa de 15 min": Un método que se hace en el escritorio, sin equipo, y que ataca la causa raíz de la tensión en lugar de solo los síntomas.',
      informe_md: '# Informe de Mercado: Yoga Tech\n\nEste nicho tiene una alta demanda debido al aumento del trabajo remoto. El avatar busca soluciones rápidas (menos de 20 min) que no requieran equipo especial.\n\n## Oportunidades\n- Rutinas de estiramiento en la silla.\n- Ejercicios de movilidad para las muñecas (prevención de túnel carpiano).'
    },
    {
      id: 'sample-inv-2',
      created_at: new Date(Date.now() - 172800000).toISOString(),
      nicho: 'Marketing Digital para Restaurantes Locales',
      avatar: 'Dueños de pequeños restaurantes que dependen del tráfico local y están frustrados por las altas comisiones de las apps de delivery.',
      dolores: [
        'Dependencia excesiva de UberEats/Rappi',
        'Poca visibilidad en Google Maps y redes sociales',
        'Dificultad para fidelizar clientes recurrentes'
      ],
      metodos_fallidos: [
        'Pagar anuncios genéricos en Facebook',
        'Contratar agencias de redes sociales caras',
        'Regalar cupones de descuento masivos'
      ],
      vehiculo_nuevo: 'El "Sistema de Atracción Directa QR": Un método para capturar los datos de los clientes que ya visitan el local y traerlos de vuelta sin pagar comisiones a terceros.',
      informe_md: '# Informe de Mercado: GastroMarketing\n\nLos dueños de restaurantes necesitan sistemas de "atracción directa" que no les quiten margen de beneficio.\n\n## Estrategia\n- Google Business Profile optimizado.\n- Campañas de Instagram con cupones QR.'
    }
  ]);

  const [productos, setProductos] = useState<any[]>([
    {
      id: 'sample-prod-1',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      nombre: 'Código Zen: Yoga de 15 min para Devs',
      descripcion: 'Un programa de estiramientos diseñado específicamente para aliviar el dolor de espalda sin salir de tu escritorio.',
      precio: 27,
      assets: {
        vsl_guion: 'ATENCIÓN: ¿Tu espalda te está gritando después de 8 horas de código?\n\nINTERÉS: He pasado años en la misma silla que tú, hasta que descubrí que 15 minutos de movimientos específicos pueden revertir meses de tensión.\n\nDESEO: Imagina terminar tu jornada laboral con energía, sin ese nudo en el cuello y con la mente clara.\n\nACCIÓN: Haz clic abajo y descarga el método Código Zen por solo $27.',
        emails: [
          'Asunto: Tu silla te está matando (literalmente)\n\nHola,\n\n¿Sabías que pasar 8 horas sentado equivale a fumar un paquete de cigarrillos al día para tu columna?',
          'Asunto: 15 minutos vs 8 horas de dolor\n\nNo necesitas una hora de gimnasio, necesitas los 5 movimientos que te muestro aquí.'
        ],
        contenido: '## Módulo 1: Descompresión Lumbar\n- El estiramiento del gato sentado.\n- Apertura de cadera en escritorio.\n\n## Módulo 2: Liberación Cervical\n- Retracción escapular.\n- Estiramiento de trapecio superior.',
        lead_magnet: {
          titulo: 'Guía: 5 Estiramientos de Escritorio',
          descripcion: 'Recupera tu postura en 5 minutos sin levantarte de la silla.',
          copy_pas: {
            problema: 'Pasas 8 horas al día sentado destruyendo tu columna.',
            agitacion: 'El dolor lumbar crónico no solo te quita productividad, te quita calidad de vida y sueño.',
            solucion: 'Descarga esta guía gratuita y libera la tensión acumulada hoy mismo.'
          }
        },
        ads: {
          big_domino: 'Si logramos que los programadores crean que la "Descompresión Activa de 15 min" es la única forma real de revertir el daño de estar sentado 8 horas sin dejar de ser productivos, entonces todas las demás soluciones (sillas caras, gimnasio, masajes) se vuelven irrelevantes.',
          fb_ads: [
            { tipo: 'PAS (Dolor)', copy: '¿Espalda rígida por el código? 💻 Descubre el método de 15 min para programadores sin dolor. ¡Haz clic!' },
            { tipo: 'AIDA (Deseo)', copy: 'Pasar 8 horas sentado no tiene por qué ser una tortura. He diseñado "Código Zen" para que recuperes tu movilidad sin dejar de producir. 🧘‍♂️' },
            { tipo: 'Híbrido (Story)', copy: 'Como programador, sé lo que es terminar el día con un nudo en el cuello. Después de probar mil sillas ergonómicas, descubrí que la solución no era el asiento, sino el movimiento. Presento Código Zen: el sistema de 15 minutos que salvará tu carrera y tu columna.' }
          ],
          tiktok_script: 'ESCENA 1: Programador encorvado escribiendo código.\nTEXTO: "POV: Tu espalda a las 5 PM"\nESCENA 2: El mismo programador haciendo un estiramiento rápido.\nTEXTO: "15 minutos de Código Zen"\nESCENA 3: Programador sonriendo y con buena postura.\nLLAMADO A LA ACCIÓN: Link en bio.',
          image_prompt: 'A professional programmer sitting at a desk with a clean setup, doing a simple neck stretch, soft morning light, high quality photography, 4k',
          video_prompt: 'Cinematic shot of a developer transitioning from a slumped posture to a healthy upright position while a glowing digital spine aligns, 3D animation style'
        }
      }
    },
    {
      id: 'sample-prod-2',
      created_at: new Date(Date.now() - 172800000).toISOString(),
      nombre: 'Restaurante Lleno: El Método de 3 Pasos',
      descripcion: 'Cómo atraer clientes a tu restaurante sin regalar tu dinero a las apps de delivery.',
      precio: 97,
      assets: {
        vsl_guion: 'ATENCIÓN: ¿Estás harto de ver tu restaurante vacío mientras las apps de delivery se quedan con el 30% de tus ventas?\n\nINTERÉS: Existe una forma de que los clientes te encuentren directamente en Google y Facebook sin intermediarios.\n\nDESEO: Recupera el control de tu negocio y llena tus mesas todas las noches.\n\nACCIÓN: Únete al programa Restaurante Lleno hoy mismo.',
        emails: [
          'Asunto: El robo del 30%\n\nDeja de trabajar para las apps y empieza a trabajar para tu bolsillo.',
          'Asunto: Tu restaurante en el mapa\n\nLiteralmente. Te enseñamos a dominar Google Maps en una tarde.'
        ],
        contenido: '## Fase 1: Optimización de Google Maps\n## Fase 2: Anuncios de Proximidad\n## Fase 3: Sistema de Fidelización QR'
      }
    }
  ]);

  // Cargar datos iniciales
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    if (!supabase) {
      console.warn('Supabase not configured. Using sample data.');
      return;
    }
    try {
      const { data: inv } = await supabase.from('investigaciones').select('*').order('created_at', { ascending: false });
      const { data: prod } = await supabase.from('productos').select('*').order('created_at', { ascending: false });
      
      // Merge sample data with DB data
      // We keep sample data if DB is empty, or append DB data to sample data
      setInvestigaciones(prev => {
        const samples = prev.filter(p => p.id.startsWith('sample'));
        return inv && inv.length > 0 ? [...inv, ...samples] : samples;
      });
      
      setProductos(prev => {
        const samples = prev.filter(p => p.id.startsWith('sample'));
        return prod && prod.length > 0 ? [...prod, ...samples] : samples;
      });
    } catch (e) {
      console.error('Error fetching data:', e);
    }
  };

  const addLog = (agent: string, message: string, status: 'info' | 'success' | 'error' = 'info') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      agent,
      message,
      status,
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50));
  };

  const runWorkflow = async () => {
    if (!niche) return;
    
    try {
      // 1. Investigador
      setStatus(prev => ({ ...prev, investigador: 'working' }));
      addLog('Investigador', `Iniciando investigación del nicho: ${niche}`);
      const research = await agents.investigador(niche);
      
      // Guardar investigación
      if (supabase) {
        const { data: invData, error: invErr } = await supabase.from('investigaciones').insert([{
          nicho: niche,
          avatar: research.avatar,
          dolores: research.dolores,
          informe_md: research.informe_md
        }]).select();

        if (invErr) throw invErr;
      } else {
        // Fallback local
        const mockInv = { id: Math.random().toString(), created_at: new Date().toISOString(), nicho: niche, ...research };
        setInvestigaciones(prev => [mockInv, ...prev]);
      }
      
      setStatus(prev => ({ ...prev, investigador: 'done' }));
      addLog('Investigador', 'Investigación completada y guardada', 'success');

      // 2. Creador
      setStatus(prev => ({ ...prev, creador: 'working' }));
      addLog('Creador', 'Generando ecosistema de ventas (Lead Magnet, VSL, Upsell, Downsell)...');
      const product = await agents.creador(research);
      
      const productAssets = {
        vsl_guion: product.vsl_guion,
        emails: product.emails,
        contenido: product.contenido_producto,
        lead_magnet: product.lead_magnet,
        upsell: product.upsell,
        downsell: product.downsell
      };

      // Guardar producto
      if (supabase) {
        const { data: prodData, error: prodErr } = await supabase.from('productos').insert([{
          nombre: product.titulo,
          descripcion: product.vsl_guion.substring(0, 200),
          precio: 47, // Precio base por defecto
          assets: productAssets
        }]).select();

        if (prodErr) throw prodErr;
      } else {
        // Fallback local
        const mockProd = { 
          id: Math.random().toString(), 
          created_at: new Date().toISOString(), 
          nombre: product.titulo, 
          descripcion: product.vsl_guion.substring(0, 200),
          precio: 47,
          assets: productAssets
        };
        setProductos(prev => [mockProd, ...prev]);
      }

      setStatus(prev => ({ ...prev, creador: 'done' }));
      addLog('Creador', 'Ecosistema de ventas generado', 'success');

      // 3. Anunciante
      setStatus(prev => ({ ...prev, anunciante: 'working' }));
      addLog('Anunciante', 'Generando estrategia de anuncios y creativos...');
      const ads = await agents.anunciante(product, research);

      // Actualizar producto con anuncios
      setProductos(prev => prev.map(p => {
        if (p.nombre === product.titulo) {
          return { ...p, assets: { ...p.assets, ads } };
        }
        return p;
      }));

      // Si usamos Supabase, actualizar también
      if (supabase) {
        // En un sistema real buscaríamos por ID, aquí simplificamos
        await supabase.from('productos')
          .update({ assets: { ...productAssets, ads } })
          .eq('nombre', product.titulo);
      }
      
      setStatus(prev => ({ ...prev, anunciante: 'done' }));
      addLog('Anunciante', 'Anuncios y creativos generados y guardados', 'success');

      // 4. Técnico
      setStatus(prev => ({ ...prev, tecnico: 'working' }));
      addLog('Técnico', 'Sincronizando con Stripe...');
      await new Promise(r => setTimeout(r, 1000));
      setStatus(prev => ({ ...prev, tecnico: 'done' }));
      addLog('Técnico', 'Infraestructura lista', 'success');

      // 5. Operativo
      setStatus(prev => ({ ...prev, operativo: 'working' }));
      addLog('Operativo', 'Activando bots...');
      await new Promise(r => setTimeout(r, 1000));
      setStatus(prev => ({ ...prev, operativo: 'done' }));
      addLog('Operativo', 'Sistema en vivo', 'success');

      fetchData(); // Recargar listas

    } catch (error: any) {
      addLog('Sistema', `Error: ${error.message}`, 'error');
      console.error(error);
    }
  };

  const scoutTrends = async () => {
    try {
      setStatus(prev => ({ ...prev, cazador: 'working' }));
      addLog('Cazador', 'Iniciando búsqueda de tendencias en Reddit, Google y Hotmart...');
      const result = await agents.cazadorTendencias();
      setTendencias(result.tendencias || []);
      setStatus(prev => ({ ...prev, cazador: 'done' }));
      addLog('Cazador', 'Tendencias detectadas con éxito', 'success');
    } catch (error: any) {
      addLog('Cazador', `Error: ${error.message}`, 'error');
      setStatus(prev => ({ ...prev, cazador: 'error' }));
    }
  };

  const FunnelPreviewer = ({ product, step, onStepChange, onClose }: { 
    product: any, 
    step: string, 
    onStepChange: (s: any) => void,
    onClose: () => void 
  }) => {
    const assets = product.assets;
    if (!assets) return null;

    return (
      <div className="fixed inset-0 z-[100] bg-black flex flex-col animate-in fade-in duration-300">
        {/* Browser Chrome */}
        <div className="bg-zinc-900 border-b border-zinc-800 p-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
              <XCircle className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2 bg-zinc-950 px-4 py-1.5 rounded-full border border-zinc-800">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-mono text-zinc-400">https://samv.ai/funnel/{product.id.substring(0,6)}/{step}</span>
            </div>
          </div>
          <div className="flex gap-2">
            {['optin', 'sales', 'upsell', 'downsell', 'thanks'].map((s) => (
              <button
                key={s}
                onClick={() => onStepChange(s)}
                className={cn(
                  "px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                  step === s ? "bg-emerald-500 text-black" : "bg-zinc-800 text-zinc-500 hover:bg-zinc-700"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto bg-white text-zinc-900">
          {step === 'optin' && (
            <div className="max-w-4xl mx-auto py-20 px-6 text-center space-y-8">
              <div className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-widest">Recurso Gratuito</div>
              <h1 className="text-5xl font-black tracking-tight leading-tight">
                {assets.lead_magnet?.hook_optin || "Descarga tu guía gratuita"}
              </h1>
              <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
                {assets.lead_magnet?.descripcion || "Obtén acceso instantáneo a los secretos del nicho."}
              </p>
              <div className="max-w-md mx-auto bg-zinc-50 p-8 rounded-3xl border border-zinc-200 shadow-xl">
                <input type="email" placeholder="Tu mejor email..." className="w-full p-4 rounded-xl border border-zinc-300 mb-4 focus:ring-2 focus:ring-emerald-500 outline-none" />
                <button className="w-full bg-emerald-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-emerald-600 transition-all shadow-lg">
                  ¡QUIERO MI {assets.lead_magnet?.titulo.toUpperCase()}!
                </button>
                <p className="text-[10px] text-zinc-400 mt-4">Respetamos tu privacidad. 100% libre de spam.</p>
              </div>
            </div>
          )}

          {step === 'sales' && (
            <div className="max-w-5xl mx-auto py-20 px-6 space-y-12">
              <div className="text-center space-y-4">
                <h1 className="text-4xl font-black tracking-tight">{assets.titulo || product.nombre}</h1>
                <div className="aspect-video bg-zinc-900 rounded-[2rem] flex items-center justify-center relative overflow-hidden group cursor-pointer shadow-2xl">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <Play className="w-20 h-20 text-white fill-current relative z-10 group-hover:scale-110 transition-transform" />
                  <div className="absolute bottom-8 left-8 right-8 text-white text-left">
                    <p className="text-sm font-bold uppercase tracking-widest opacity-70 mb-2">VSL en reproducción</p>
                    <p className="text-xl font-medium">Mira este video antes de que sea eliminado...</p>
                  </div>
                </div>
              </div>
              <div className="max-w-3xl mx-auto space-y-8">
                <div className="bg-emerald-50 p-8 rounded-3xl border border-emerald-100">
                  <h2 className="text-2xl font-bold mb-4">¿Qué vas a lograr?</h2>
                  <div className="prose prose-zinc">
                    <ReactMarkdown>{assets.contenido}</ReactMarkdown>
                  </div>
                </div>
                <div className="text-center py-12 border-t border-zinc-100">
                  <p className="text-zinc-400 text-sm mb-2 line-through">Precio Regular: $197</p>
                  <p className="text-5xl font-black text-emerald-600 mb-8">HOY: ${product.precio}</p>
                  <button className="bg-emerald-500 text-white px-12 py-6 rounded-2xl font-black text-2xl hover:bg-emerald-600 transition-all shadow-xl hover:scale-105">
                    ¡SÍ, QUIERO ACCESO INSTANTÁNEO!
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 'upsell' && (
            <div className="max-w-4xl mx-auto py-20 px-6 text-center space-y-8">
              <div className="bg-purple-600 text-white py-2 px-6 rounded-full inline-block text-sm font-bold animate-pulse">¡ESPERA! OFERTA ÚNICA</div>
              <h1 className="text-4xl font-black tracking-tight">
                {assets.upsell?.titulo || "Añade esto a tu pedido"}
              </h1>
              <p className="text-xl text-zinc-600">
                {assets.upsell?.oferta || "Acelera tus resultados con nuestra oferta exclusiva."}
              </p>
              <div className="bg-zinc-50 p-10 rounded-[3rem] border-2 border-dashed border-purple-200">
                <p className="text-sm text-zinc-500 mb-4">Añade esto por solo un pago adicional de $97</p>
                <button className="w-full bg-purple-600 text-white py-5 rounded-2xl font-bold text-xl hover:bg-purple-700 transition-all shadow-lg">
                  SÍ, AÑADIR A MI PEDIDO
                </button>
                <button className="mt-4 text-zinc-400 text-sm hover:underline">No gracias, prefiero ir más lento.</button>
              </div>
            </div>
          )}

          {step === 'downsell' && (
            <div className="max-w-4xl mx-auto py-20 px-6 text-center space-y-8">
              <h1 className="text-4xl font-black tracking-tight">
                {assets.downsell?.titulo || "¿El precio es un problema?"}
              </h1>
              <p className="text-xl text-zinc-600">
                {assets.downsell?.oferta || "No queremos que te quedes fuera. Aquí tienes una opción especial."}
              </p>
              <button className="bg-zinc-900 text-white px-10 py-4 rounded-xl font-bold">VER OPCIÓN ESPECIAL</button>
            </div>
          )}

          {step === 'thanks' && (
            <div className="max-w-4xl mx-auto py-20 px-6 text-center space-y-8">
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10" />
              </div>
              <h1 className="text-4xl font-black tracking-tight">¡Bienvenido a bordo!</h1>
              <p className="text-xl text-zinc-600">Tu pedido ha sido procesado con éxito. Revisa tu email para los detalles de acceso.</p>
              <div className="bg-zinc-50 p-8 rounded-3xl border border-zinc-200 text-left">
                <h3 className="font-bold mb-4">Resumen de tu compra:</h3>
                <div className="flex justify-between py-2 border-b border-zinc-200">
                  <span>{product.nombre}</span>
                  <span className="font-mono">${product.precio}</span>
                </div>
                <div className="flex justify-between py-4 font-bold text-lg">
                  <span>Total</span>
                  <span className="text-emerald-600">${product.precio}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'trends', label: 'Explorador', icon: Compass },
    { id: 'research', label: 'Investigación', icon: Search },
    { id: 'products', label: 'Productos', icon: Package },
    { id: 'ads', label: 'Anuncios', icon: Megaphone },
    { id: 'funnels', label: 'Funnels', icon: MousePointer2 },
    { id: 'leads', label: 'Leads', icon: Users },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#0A0A0A] text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800/50 flex flex-col bg-[#0D0D0D]">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)]">
            <Zap className="w-5 h-5 text-black fill-current" />
          </div>
          <h1 className="font-bold text-xl tracking-tight">SAMV <span className="text-emerald-500 text-xs font-mono align-top">v1.0</span></h1>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                activeTab === item.id 
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                  : "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/50"
              )}
            >
              <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-emerald-400" : "text-zinc-500 group-hover:text-zinc-300")} />
              <span className="font-medium text-sm">{item.label}</span>
              {activeTab === item.id && (
                <motion.div layoutId="active-pill" className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-zinc-800/50">
          <div className="bg-zinc-900/50 rounded-2xl p-4 border border-zinc-800/50">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Estado Global</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-medium">Sistema Autónomo Activo</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-zinc-800/50 flex items-center justify-between px-8 bg-[#0D0D0D]/50 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <span className="text-zinc-500 text-sm">Proyectos</span>
            <ChevronRight className="w-4 h-4 text-zinc-700" />
            <span className="text-sm font-medium">Lanzamiento Automático #01</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              {['Investigador', 'Creador', 'Anunciante', 'Técnico', 'Operativo'].map((agent, i) => (
                <div 
                  key={agent}
                  title={agent}
                  className={cn(
                    "w-8 h-8 rounded-full border-2 border-[#0A0A0A] flex items-center justify-center text-[10px] font-bold",
                    status[agent.toLowerCase()] === 'working' ? "bg-emerald-500 text-black animate-pulse" : 
                    status[agent.toLowerCase()] === 'done' ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-500"
                  )}
                >
                  {agent[0]}
                </div>
              ))}
            </div>
            <button className="bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-1.5 rounded-full text-sm font-bold transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Nuevo Funnel
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {activeTab === 'dashboard' && (
            <div className="max-w-6xl mx-auto space-y-8">
              {/* Hero Section */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-gradient-to-br from-zinc-900 to-black p-8 rounded-3xl border border-zinc-800/50 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] -mr-32 -mt-32 transition-all group-hover:bg-emerald-500/10" />
                  <h2 className="text-3xl font-bold mb-4 tracking-tight">Iniciar Nueva <span className="text-emerald-500">Operación Autónoma</span></h2>
                  <p className="text-zinc-400 mb-8 max-w-md">Define un nicho y deja que los agentes se encarguen de la investigación, creación y despliegue del funnel completo.</p>
                  
                  <div className="flex gap-3 mb-8">
                    <div className="flex-1 relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                      <input 
                        type="text" 
                        placeholder="Ej: Yoga para programadores con dolor de espalda"
                        value={niche}
                        onChange={(e) => setNiche(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all text-lg"
                      />
                    </div>
                    <button 
                      onClick={runWorkflow}
                      disabled={!niche || Object.values(status).some(s => s === 'working')}
                      className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-black px-8 py-4 rounded-2xl font-bold transition-all flex items-center gap-3 shadow-xl shadow-emerald-500/10"
                    >
                      {Object.values(status).some(s => s === 'working') ? (
                        <>
                          <Activity className="w-5 h-5 animate-spin" />
                          Procesando...
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5 fill-current" />
                          Ejecutar SAMV
                        </>
                      )}
                    </button>
                  </div>

                  {/* Visual Flow Explanation */}
                  <div className="flex items-center justify-between p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800/50">
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">0</div>
                      <span className="text-[10px] uppercase font-bold text-zinc-500">Explorar</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-800" />
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold">1</div>
                      <span className="text-[10px] uppercase font-bold text-zinc-500">Investigar</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-800" />
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold">2</div>
                      <span className="text-[10px] uppercase font-bold text-zinc-500">Producto</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-800" />
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold">3</div>
                      <span className="text-[10px] uppercase font-bold text-zinc-500">Anuncios</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-800" />
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center text-xs font-bold">4</div>
                      <span className="text-[10px] uppercase font-bold text-zinc-500">Funnel</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-zinc-800" />
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold">5</div>
                      <span className="text-[10px] uppercase font-bold text-zinc-500">Leads</span>
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50 flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg">Métricas Live</h3>
                    <div className="px-2 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded uppercase tracking-wider">Real-time</div>
                  </div>
                  <div className="space-y-6 flex-1">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-zinc-500 text-xs uppercase font-bold tracking-widest mb-1">Ventas Hoy</p>
                        <p className="text-3xl font-mono font-bold">$1,240.00</p>
                      </div>
                      <div className="text-emerald-500 text-sm font-bold flex items-center gap-1">
                        +12% <ArrowRight className="w-3 h-3 -rotate-45" />
                      </div>
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-zinc-500 text-xs uppercase font-bold tracking-widest mb-1">Leads Capturados</p>
                        <p className="text-3xl font-mono font-bold">482</p>
                      </div>
                      <div className="text-emerald-500 text-sm font-bold flex items-center gap-1">
                        +5% <ArrowRight className="w-3 h-3 -rotate-45" />
                      </div>
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-zinc-500 text-xs uppercase font-bold tracking-widest mb-1">ROI Promedio</p>
                        <p className="text-3xl font-mono font-bold">4.2x</p>
                      </div>
                      <div className="text-emerald-500 text-sm font-bold flex items-center gap-1">
                        +0.8 <ArrowRight className="w-3 h-3 -rotate-45" />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Workflow Status & Logs */}
              <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Agents Status */}
                <div className="lg:col-span-1 space-y-4">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-500" />
                    Orquestación de Agentes
                  </h3>
                  <div className="space-y-3">
                    {[
                      { id: 'cazador', name: 'Cazador', desc: 'Búsqueda de tendencias' },
                      { id: 'investigador', name: 'Investigador', desc: 'Análisis de nicho y avatar' },
                      { id: 'creador', name: 'Creador', desc: 'Contenido, VSL y Copy AIDA' },
                      { id: 'anunciante', name: 'Anunciante', desc: 'Copy Ads y Creativos IA' },
                      { id: 'tecnico', name: 'Técnico', desc: 'Stripe, Vercel y Despliegue' },
                      { id: 'operativo', name: 'Operativo', desc: 'Soporte y Comunidad' },
                    ].map((agent) => (
                      <div key={agent.id} className="bg-zinc-900/30 border border-zinc-800/50 p-4 rounded-2xl flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500",
                          status[agent.id] === 'working' ? "bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.3)]" :
                          status[agent.id] === 'done' ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-500"
                        )}>
                          {status[agent.id] === 'working' ? <Activity className="w-5 h-5 animate-spin" /> : 
                           status[agent.id] === 'done' ? <CheckCircle2 className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-sm">{agent.name}</h4>
                          <p className="text-xs text-zinc-500">{agent.desc}</p>
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">
                          {status[agent.id]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Terminal Logs */}
                <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden flex flex-col h-[450px]">
                  <div className="bg-zinc-900 px-6 py-3 border-b border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-emerald-500" />
                      <span className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-widest">System Logs</span>
                    </div>
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                      <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                      <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 font-mono text-xs space-y-2">
                    <AnimatePresence initial={false}>
                      {logs.length === 0 ? (
                        <div className="text-zinc-700 italic">Esperando instrucciones...</div>
                      ) : (
                        logs.map((log) => (
                          <motion.div 
                            key={log.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex gap-4"
                          >
                            <span className="text-zinc-600 shrink-0">[{log.timestamp}]</span>
                            <span className={cn(
                              "font-bold shrink-0 w-24",
                              log.agent === 'Investigador' ? "text-blue-400" :
                              log.agent === 'Creador' ? "text-purple-400" :
                              log.agent === 'Anunciante' ? "text-pink-400" :
                              log.agent === 'Técnico' ? "text-orange-400" :
                              log.agent === 'Operativo' ? "text-emerald-400" : "text-zinc-400"
                            )}>{log.agent}</span>
                            <span className={cn(
                              log.status === 'success' ? "text-emerald-400" :
                              log.status === 'error' ? "text-red-400" : "text-zinc-300"
                            )}>{log.message}</span>
                          </motion.div>
                        ))
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'trends' && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold">Explorador de <span className="text-emerald-500">Tendencias</span></h2>
                  <p className="text-zinc-500 text-sm mt-2">Agente autónomo buscando en Reddit, Google Trends y Hotmart.</p>
                </div>
                <button 
                  onClick={scoutTrends}
                  disabled={status.cazador === 'working'}
                  className="bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  {status.cazador === 'working' ? <Activity className="w-4 h-4 animate-spin" /> : <Compass className="w-4 h-4" />}
                  Escanear Mercado
                </button>
              </div>

              {tendencias.length === 0 ? (
                <div className="bg-zinc-900/30 border border-dashed border-zinc-800 rounded-3xl py-20 text-center">
                  <TrendingUp className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                  <p className="text-zinc-500">Haz clic en "Escanear Mercado" para que el Agente Cazador busque oportunidades rentables.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {tendencias.map((trend, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50 hover:border-emerald-500/30 transition-all group"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-500">
                            <Flame className="w-4 h-4" />
                          </div>
                          <h3 className="font-bold text-lg">{trend.nicho}</h3>
                        </div>
                        <div className="flex items-center gap-1">
                          {[...Array(10)].map((_, idx) => (
                            <div key={idx} className={cn("w-1 h-3 rounded-full", idx < trend.dificultad ? "bg-emerald-500" : "bg-zinc-800")} />
                          ))}
                        </div>
                      </div>
                      
                      <div className="space-y-4 mb-6">
                        <div className="bg-red-500/5 p-4 rounded-2xl border border-red-500/10">
                          <p className="text-[10px] uppercase font-bold text-red-500 mb-1 tracking-widest">Dolor Urgente</p>
                          <p className="text-sm text-zinc-300 leading-relaxed">{trend.dolor_urgente}</p>
                        </div>
                        
                        <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                          <p className="text-[10px] uppercase font-bold text-zinc-500 mb-1 tracking-widest">Vehículo Tradicional Fallido</p>
                          <p className="text-xs text-zinc-500 italic">{trend.vehiculo_fallido}</p>
                        </div>

                        <div className="bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10">
                          <p className="text-[10px] uppercase font-bold text-emerald-500 mb-1 tracking-widest">Herramienta de Alta Utilidad</p>
                          <p className="text-sm font-medium text-emerald-400">{trend.herramienta_sugerida}</p>
                        </div>
                      </div>

                      <button 
                        onClick={() => {
                          setNiche(trend.nicho);
                          setActiveTab('dashboard');
                        }}
                        className="w-full py-3 bg-zinc-800 hover:bg-emerald-500 hover:text-black rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                      >
                        Usar este Nicho <ArrowRight className="w-3 h-3" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'research' && (
            <div className="max-w-6xl mx-auto space-y-8">
              {!selectedResearchId ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {investigaciones.map((inv) => (
                    <button 
                      key={inv.id}
                      onClick={() => setSelectedResearchId(inv.id)}
                      className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50 hover:border-emerald-500/50 transition-all text-left group"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                          <Search className="w-5 h-5" />
                        </div>
                        <span className="text-[10px] text-zinc-500 font-mono">{new Date(inv.created_at).toLocaleDateString()}</span>
                      </div>
                      <h3 className="font-bold text-lg mb-2 group-hover:text-emerald-400 transition-colors">{inv.nicho}</h3>
                      <p className="text-xs text-zinc-500 line-clamp-2 mb-4">{inv.avatar}</p>
                      <div className="flex gap-2">
                        {inv.dolores?.slice(0, 2).map((d: string, i: number) => (
                          <span key={i} className="px-2 py-1 bg-zinc-800 rounded-lg text-[10px] text-zinc-400">Dolor {i+1}</span>
                        ))}
                      </div>
                    </button>
                  ))}
                  {investigaciones.length === 0 && (
                    <div className="col-span-full py-20 text-center text-zinc-500">No hay investigaciones guardadas.</div>
                  )}
                </div>
              ) : (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {(() => {
                    const inv = investigaciones.find(i => i.id === selectedResearchId);
                    if (!inv) return null;
                    return (
                      <>
                        <div className="flex items-center justify-between">
                          <button onClick={() => setSelectedResearchId(null)} className="text-zinc-500 hover:text-white flex items-center gap-2 text-sm">
                            <ArrowRight className="w-4 h-4 rotate-180" /> Volver al listado
                          </button>
                          <h2 className="text-3xl font-bold text-emerald-500">{inv.nicho}</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                            <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4">Avatar Psicográfico</h3>
                            <p className="text-sm leading-relaxed text-zinc-300">{inv.avatar}</p>
                          </div>
                          <div className="md:col-span-2 bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                            <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4">Dolores de Alta Urgencia</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {inv.dolores?.map((dolor: string, i: number) => (
                                <div key={i} className="flex items-start gap-3 bg-zinc-950/50 p-4 rounded-2xl border border-zinc-800/50">
                                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                                  <span className="text-sm text-zinc-300">{dolor}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                            <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4">Métodos Comunes Fallidos</h3>
                            <div className="space-y-3">
                              {inv.metodos_fallidos?.map((metodo: string, i: number) => (
                                <div key={i} className="flex items-center gap-3 text-zinc-500 text-sm">
                                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
                                  {metodo}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="bg-emerald-500/5 p-6 rounded-3xl border border-emerald-500/20">
                            <h3 className="text-emerald-500 text-xs font-bold uppercase tracking-widest mb-4">El Nuevo Vehículo (Oportunidad)</h3>
                            <p className="text-sm text-emerald-100 leading-relaxed font-medium">{inv.vehiculo_nuevo}</p>
                          </div>
                        </div>
                        <div className="bg-zinc-900/50 p-8 rounded-3xl border border-zinc-800/50 prose prose-invert max-w-none">
                          <ReactMarkdown>{inv.informe_md}</ReactMarkdown>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {activeTab === 'products' && (
            <div className="max-w-6xl mx-auto space-y-8">
              {!selectedProductId ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {productos.map((prod) => (
                    <button 
                      key={prod.id}
                      onClick={() => setSelectedProductId(prod.id)}
                      className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50 hover:border-emerald-500/50 transition-all text-left group"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500">
                          <Package className="w-5 h-5" />
                        </div>
                        <span className="text-lg font-mono font-bold text-emerald-500">${prod.precio}</span>
                      </div>
                      <h3 className="font-bold text-lg mb-2 group-hover:text-emerald-400 transition-colors">{prod.nombre}</h3>
                      <p className="text-xs text-zinc-500 line-clamp-2 mb-4">{prod.descripcion}</p>
                      <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Funnel Activo
                      </div>
                    </button>
                  ))}
                  {productos.length === 0 && (
                    <div className="col-span-full py-20 text-center text-zinc-500">No hay productos generados.</div>
                  )}
                </div>
              ) : (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {(() => {
                    const prod = productos.find(p => p.id === selectedProductId);
                    if (!prod) return null;
                    return (
                      <>
                        <div className="flex items-center justify-between">
                          <button onClick={() => setSelectedProductId(null)} className="text-zinc-500 hover:text-white flex items-center gap-2 text-sm">
                            <ArrowRight className="w-4 h-4 rotate-180" /> Volver al listado
                          </button>
                          <div className="flex items-center gap-4">
                            <button 
                              onClick={() => {
                                setPreviewProduct(prod);
                                setPreviewStep('optin');
                              }}
                              className="bg-emerald-500/10 text-emerald-500 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-500/20 transition-all flex items-center gap-2"
                            >
                              <Play className="w-3 h-3" /> Previsualizar Funnel
                            </button>
                            <h2 className="text-3xl font-bold text-emerald-500">{prod.nombre}</h2>
                          </div>
                        </div>

                        {/* Funnel Visual Map */}
                        <div className="bg-zinc-900/30 p-8 rounded-[2rem] border border-zinc-800/50 overflow-x-auto">
                          <div className="min-w-[800px] flex items-center justify-between relative">
                            {/* Connection Lines Background */}
                            <div className="absolute top-1/2 left-0 w-full h-px bg-zinc-800 -translate-y-1/2 z-0" />
                            
                            {/* Step 1: Opt-in */}
                            <div className="relative z-10 flex flex-col items-center gap-3 group">
                              <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 group-hover:border-emerald-500/50 group-hover:text-emerald-500 transition-all shadow-xl">
                                <Users className="w-6 h-6" />
                              </div>
                              <div className="text-center">
                                <p className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest">Paso 1</p>
                                <p className="text-xs font-bold text-zinc-300">Opt-in Page</p>
                                <p className="text-[9px] text-zinc-500 mt-1">Captación de Leads</p>
                              </div>
                            </div>

                            <ArrowRight className="w-4 h-4 text-zinc-700 relative z-10" />

                            {/* Step 2: VSL */}
                            <div className="relative z-10 flex flex-col items-center gap-3 group">
                              <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 group-hover:border-emerald-500/50 group-hover:text-emerald-500 transition-all shadow-xl">
                                <Play className="w-6 h-6 fill-current" />
                              </div>
                              <div className="text-center">
                                <p className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest">Paso 2</p>
                                <p className="text-xs font-bold text-zinc-300">Sales Page (VSL)</p>
                                <p className="text-[9px] text-zinc-500 mt-1">Oferta Principal</p>
                              </div>
                            </div>

                            <ArrowRight className="w-4 h-4 text-zinc-700 relative z-10" />

                            {/* Step 3: Checkout */}
                            <div className="relative z-10 flex flex-col items-center gap-3 group">
                              <div className="w-14 h-14 rounded-2xl bg-emerald-500 text-black flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                                <ShoppingCart className="w-6 h-6" />
                              </div>
                              <div className="text-center">
                                <p className="text-[10px] uppercase font-bold text-emerald-900 tracking-widest">Conversión</p>
                                <p className="text-xs font-bold text-emerald-500">Checkout</p>
                                <p className="text-[9px] text-emerald-600 mt-1">Pago Seguro</p>
                              </div>
                            </div>

                            <div className="relative z-10 flex flex-col items-center">
                              <ArrowRight className="w-4 h-4 text-zinc-700" />
                              <div className="absolute top-full mt-2 flex flex-col items-center">
                                <div className="w-px h-8 bg-zinc-800" />
                                <div className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-[8px] font-bold text-zinc-500 uppercase tracking-tighter">Si rechaza</div>
                              </div>
                            </div>

                            {/* Step 4: Upsell */}
                            <div className="relative z-10 flex flex-col items-center gap-3 group">
                              <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 group-hover:border-purple-500/50 group-hover:text-purple-500 transition-all shadow-xl">
                                <TrendingUp className="w-6 h-6" />
                              </div>
                              <div className="text-center">
                                <p className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest">Paso 3</p>
                                <p className="text-xs font-bold text-zinc-300">Upsell (OTO)</p>
                                <p className="text-[9px] text-zinc-500 mt-1">Aumentar Ticket</p>
                              </div>

                              {/* Downsell Branch */}
                              <div className="absolute top-full mt-8 flex flex-col items-center gap-2">
                                <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-600">
                                  <Layers className="w-4 h-4" />
                                </div>
                                <div className="text-center">
                                  <p className="text-[8px] font-bold text-zinc-600 uppercase">Downsell</p>
                                </div>
                              </div>
                            </div>

                            <ArrowRight className="w-4 h-4 text-zinc-700 relative z-10" />

                            {/* Step 5: Thank You */}
                            <div className="relative z-10 flex flex-col items-center gap-3 group">
                              <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 group-hover:border-blue-500/50 group-hover:text-blue-500 transition-all shadow-xl">
                                <CheckCircle className="w-6 h-6" />
                              </div>
                              <div className="text-center">
                                <p className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest">Final</p>
                                <p className="text-xs font-bold text-zinc-300">Página de Gracias</p>
                                <p className="text-[9px] text-zinc-500 mt-1">Entrega de Activos</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                          <div className="lg:col-span-2 space-y-6">
                            {/* Lead Magnet Section */}
                            {prod.assets?.lead_magnet && (
                              <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                                <div className="flex items-center gap-2 mb-4">
                                  <Flame className="w-4 h-4 text-orange-500" />
                                  <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Fase 1: Captación (Lead Magnet - PAS)</h3>
                                </div>
                                <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-4">
                                  <div>
                                    <p className="text-sm font-bold text-emerald-400">{prod.assets.lead_magnet.titulo}</p>
                                    <p className="text-xs text-zinc-400 mt-1">{prod.assets.lead_magnet.descripcion}</p>
                                  </div>
                                  
                                  {prod.assets.lead_magnet.copy_pas && (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-zinc-900">
                                      <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800">
                                        <p className="text-[9px] uppercase font-bold text-red-500 mb-1">Problema</p>
                                        <p className="text-[10px] text-zinc-400 leading-tight">{prod.assets.lead_magnet.copy_pas.problema}</p>
                                      </div>
                                      <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800">
                                        <p className="text-[9px] uppercase font-bold text-orange-500 mb-1">Agitación</p>
                                        <p className="text-[10px] text-zinc-400 leading-tight">{prod.assets.lead_magnet.copy_pas.agitacion}</p>
                                      </div>
                                      <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800">
                                        <p className="text-[9px] uppercase font-bold text-emerald-500 mb-1">Solución</p>
                                        <p className="text-[10px] text-zinc-400 leading-tight">{prod.assets.lead_magnet.copy_pas.solucion}</p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}

                            <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                              <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4">Fase 2: Venta (Guion VSL - PAS + AIDA)</h3>
                              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 font-mono text-xs h-64 overflow-y-auto whitespace-pre-wrap text-zinc-400">
                                {prod.assets?.vsl_guion}
                              </div>
                            </div>

                            {/* Ads Section */}
                            {prod.assets?.ads && (
                              <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                                <div className="flex items-center gap-2 mb-4">
                                  <Megaphone className="w-4 h-4 text-blue-500" />
                                  <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Fase 3: Anuncios y Creativos</h3>
                                </div>
                                <div className="space-y-6">
                                  {prod.assets.ads.big_domino && (
                                    <div className="bg-blue-500/5 border border-blue-500/20 p-4 rounded-2xl">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Zap className="w-3 h-3 text-blue-500" />
                                        <p className="text-[10px] uppercase font-bold text-blue-500">The Big Domino</p>
                                      </div>
                                      <p className="text-xs text-zinc-300 italic">"{prod.assets.ads.big_domino}"</p>
                                    </div>
                                  )}
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {prod.assets.ads.fb_ads?.map((ad: any, i: number) => (
                                      <div key={i} className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                                        <p className="text-[10px] uppercase font-bold text-blue-500 mb-2">FB/IG - {ad.tipo}</p>
                                        <p className="text-xs text-zinc-400 line-clamp-4">{ad.copy}</p>
                                      </div>
                                    ))}
                                  </div>
                                  <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                                    <p className="text-[10px] uppercase font-bold text-pink-500 mb-2">TikTok Script</p>
                                    <p className="text-xs text-zinc-400 whitespace-pre-wrap">{prod.assets.ads.tiktok_script}</p>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                                      <div className="flex items-center gap-2 mb-2">
                                        <ImageIcon className="w-3 h-3 text-emerald-500" />
                                        <p className="text-[10px] uppercase font-bold text-zinc-500">Image Prompt</p>
                                      </div>
                                      <p className="text-[10px] text-zinc-500 italic mb-3">"{prod.assets.ads.image_prompt}"</p>
                                      <button className="w-full py-2 bg-emerald-500/10 text-emerald-500 rounded-lg text-[10px] font-bold hover:bg-emerald-500/20 transition-all">Generar Imagen con IA</button>
                                    </div>
                                    <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                                      <div className="flex items-center gap-2 mb-2">
                                        <Video className="w-3 h-3 text-purple-500" />
                                        <p className="text-[10px] uppercase font-bold text-zinc-500">Video Prompt (Veo)</p>
                                      </div>
                                      <p className="text-[10px] text-zinc-500 italic mb-3">"{prod.assets.ads.video_prompt}"</p>
                                      <button className="w-full py-2 bg-purple-500/10 text-purple-500 rounded-lg text-[10px] font-bold hover:bg-purple-500/20 transition-all">Generar Video con IA</button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Upsell & Downsell Section */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {prod.assets?.upsell && (
                                <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                                  <div className="flex items-center gap-2 mb-4">
                                    <TrendingUp className="w-4 h-4 text-emerald-500" />
                                    <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Fase 3: Upsell (OTO)</h3>
                                  </div>
                                  <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                                    <p className="text-sm font-bold text-emerald-400 mb-2">{prod.assets.upsell.titulo}</p>
                                    <p className="text-xs text-zinc-400">{prod.assets.upsell.oferta}</p>
                                  </div>
                                </div>
                              )}
                              {prod.assets?.downsell && (
                                <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                                  <div className="flex items-center gap-2 mb-4">
                                    <ArrowRight className="w-4 h-4 text-zinc-500 rotate-90" />
                                    <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Fase 4: Downsell</h3>
                                  </div>
                                  <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                                    <p className="text-sm font-bold text-zinc-400 mb-2">{prod.assets.downsell.titulo}</p>
                                    <p className="text-xs text-zinc-500">{prod.assets.downsell.oferta}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="space-y-6">
                            <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                              <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4">Estructura del Contenido</h3>
                              <div className="prose prose-invert prose-sm">
                                <ReactMarkdown>{prod.assets?.contenido}</ReactMarkdown>
                              </div>
                            </div>

                            <div className="bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800/50">
                              <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-4">Secuencia de Seguimiento</h3>
                              <div className="space-y-4">
                                {prod.assets?.emails?.map((email: string, i: number) => (
                                  <div key={i} className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800">
                                    <p className="text-xs font-bold text-emerald-500 mb-2">Email #{i+1}</p>
                                    <p className="text-xs text-zinc-400 line-clamp-3">{email}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {activeTab === 'ads' && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold">Central de <span className="text-emerald-500">Anuncios</span></h2>
                  <p className="text-zinc-500 text-sm mt-2">Estrategias publicitarias y creativos generados por el Agente Anunciante.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-8">
                {productos.map((prod) => (
                  <div key={prod.id} className="bg-zinc-900/50 rounded-[2rem] border border-zinc-800/50 overflow-hidden">
                    <div className="p-6 border-b border-zinc-800/50 bg-zinc-900/30 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                          <Megaphone className="w-5 h-5" />
                        </div>
                        <h3 className="font-bold text-lg">{prod.nombre}</h3>
                      </div>
                      <button 
                        onClick={() => {
                          setSelectedProductId(prod.id);
                          setActiveTab('products');
                        }}
                        className="text-xs font-bold text-zinc-500 hover:text-white transition-colors"
                      >
                        Ver Producto Completo
                      </button>
                    </div>

                    <div className="p-8 space-y-8">
                      {!prod.assets?.ads ? (
                        <div className="py-10 text-center text-zinc-600 italic">
                          No se han generado anuncios para este producto todavía.
                        </div>
                      ) : (
                        <>
                          {/* Big Domino Section */}
                          <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-6 rounded-3xl border border-blue-500/30 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                              <Zap className="w-20 h-20" />
                            </div>
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white shadow-lg">
                                <Activity className="w-4 h-4" />
                              </div>
                              <h4 className="text-sm font-black uppercase tracking-widest text-blue-400">The Big Domino (Russell Brunson Strategy)</h4>
                            </div>
                            <p className="text-lg font-medium text-zinc-200 leading-relaxed italic">
                              "{prod.assets.ads.big_domino || "Si logramos que crean que [NUEVA OPORTUNIDAD] es la clave para [RESULTADO DESEADO] y que solo se puede lograr a través de [NUESTRO VEHÍCULO], entonces todas las demás objeciones se vuelven irrelevantes."}"
                            </p>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {prod.assets.ads.fb_ads?.map((ad: any, i: number) => (
                              <div key={i} className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 flex flex-col gap-4 relative group">
                                <div className="flex items-center justify-between">
                                  <span className="px-2 py-1 bg-blue-500/10 text-blue-400 rounded text-[10px] font-bold uppercase tracking-widest">FB/IG - {ad.tipo}</span>
                                  <button className="text-zinc-600 hover:text-white transition-colors opacity-0 group-hover:opacity-100"><FileText className="w-4 h-4" /></button>
                                </div>
                                <p className="text-sm text-zinc-300 leading-relaxed">{ad.copy}</p>
                              </div>
                            ))}
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                              <div className="flex items-center gap-2">
                                <Video className="w-4 h-4 text-pink-500" />
                                <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-500">TikTok Script</h4>
                              </div>
                              <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 text-sm text-zinc-400 whitespace-pre-wrap leading-relaxed">
                                {prod.assets.ads.tiktok_script}
                              </div>
                            </div>

                            <div className="space-y-6">
                              <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                  <ImageIcon className="w-4 h-4 text-emerald-500" />
                                  <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-500">AI Image Prompt</h4>
                                </div>
                                <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800">
                                  <p className="text-xs text-zinc-500 italic mb-4">"{prod.assets.ads.image_prompt}"</p>
                                  <button className="w-full py-3 bg-emerald-500 text-black rounded-xl text-xs font-bold hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/10">
                                    Generar Imagen con IA
                                  </button>
                                </div>
                              </div>

                              <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                  <Tv className="w-4 h-4 text-purple-500" />
                                  <h4 className="text-sm font-bold uppercase tracking-widest text-zinc-500">AI Video Prompt (Veo)</h4>
                                </div>
                                <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800">
                                  <p className="text-xs text-zinc-500 italic mb-4">"{prod.assets.ads.video_prompt}"</p>
                                  <button className="w-full py-3 bg-purple-500 text-white rounded-xl text-xs font-bold hover:bg-purple-600 transition-all shadow-lg shadow-purple-500/10">
                                    Generar Video con IA
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'funnels' && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold">Arquitectura de <span className="text-emerald-500">Funnels</span></h2>
                  <p className="text-zinc-500 text-sm mt-2">Visualiza y gestiona el flujo de conversión de tus activos.</p>
                </div>
                <button className="bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-2 rounded-xl font-bold transition-all flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Nuevo Embudo
                </button>
              </div>
              
              <div className="grid grid-cols-1 gap-8">
                {productos.map((prod) => (
                  <div key={prod.id} className="bg-zinc-900/50 rounded-[2rem] border border-zinc-800/50 overflow-hidden group hover:border-emerald-500/30 transition-all">
                    <div className="p-8 border-b border-zinc-800/50 flex items-center justify-between bg-zinc-900/30">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500">
                          <MousePointer2 className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-xl">{prod.nombre}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-[10px] text-zinc-500 font-mono">ID: {prod.id.substring(0, 8)}</span>
                            <span className="w-1 h-1 rounded-full bg-zinc-700" />
                            <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Funnel Activo</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="text-right">
                          <p className="text-zinc-500 text-[10px] uppercase font-bold mb-1">Ingresos Totales</p>
                          <p className="text-xl font-mono font-bold text-emerald-500">${(Math.random() * 5000 + 1000).toFixed(2)}</p>
                        </div>
                        <button 
                          onClick={() => {
                            setSelectedProductId(prod.id);
                            setActiveTab('products');
                          }}
                          className="bg-zinc-800 hover:bg-zinc-700 p-3 rounded-xl text-zinc-400 transition-all"
                        >
                          <Settings className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="p-8 bg-zinc-950/50">
                      <div className="flex items-center justify-between gap-4">
                        {[
                          { label: 'Opt-in', icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                          { label: 'Sales Page', icon: Play, color: 'text-purple-400', bg: 'bg-purple-400/10' },
                          { label: 'Checkout', icon: ShoppingCart, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
                          { label: 'Upsell', icon: TrendingUp, color: 'text-orange-400', bg: 'bg-orange-400/10' },
                          { label: 'Success', icon: CheckCircle, color: 'text-blue-400', bg: 'bg-blue-400/10' },
                        ].map((step, i, arr) => (
                          <React.Fragment key={step.label}>
                            <div className="flex flex-col items-center gap-2">
                              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", step.bg, step.color)}>
                                <step.icon className="w-5 h-5" />
                              </div>
                              <span className="text-[10px] font-bold text-zinc-500 uppercase">{step.label}</span>
                            </div>
                            {i < arr.length - 1 && (
                              <div className="flex-1 h-px bg-zinc-800 relative">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-zinc-950 px-2 text-[8px] font-mono text-zinc-600">
                                  {Math.floor(Math.random() * 40 + 10)}%
                                </div>
                              </div>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    <div className="px-8 py-4 bg-zinc-900/30 border-t border-zinc-800/50 flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-xs text-zinc-400"><span className="font-bold text-zinc-200">12</span> usuarios en vivo</span>
                        </div>
                        <div className="text-xs text-zinc-500">Última venta: hace 14 min</div>
                      </div>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => {
                            setPreviewProduct(prod);
                            setPreviewStep('optin');
                          }}
                          className="text-xs font-bold text-zinc-400 hover:text-white transition-colors"
                        >
                          Ver Landing
                        </button>
                        <button className="px-4 py-2 bg-emerald-500 text-black rounded-lg text-xs font-bold hover:bg-emerald-400 transition-all">Abrir Editor</button>
                      </div>
                    </div>
                  </div>
                ))}
                {productos.length === 0 && (
                  <div className="col-span-full py-20 text-center text-zinc-500">No hay embudos activos. Genera un producto para comenzar.</div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'leads' && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold">Gestión de <span className="text-emerald-500">Prospectos</span></h2>
                <div className="flex gap-3">
                  <button className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition-all">Exportar CSV</button>
                  <button className="bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-2 rounded-xl text-sm font-bold transition-all">Sincronizar CRM</button>
                </div>
              </div>

              <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800/50 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-900/80 border-b border-zinc-800">
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Prospecto</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Email</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Embudo / Producto</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Fecha</th>
                      <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50">
                    {[
                      { name: 'Juan Pérez', email: 'juan@example.com', source: 'Código Zen', date: '2024-03-01', status: 'Hot', funnel_id: 'sample-prod-1' },
                      { name: 'Maria Garcia', email: 'maria@example.com', source: 'Restaurante Lleno', date: '2024-03-01', status: 'Warm', funnel_id: 'sample-prod-2' },
                      { name: 'Carlos Ruiz', email: 'carlos@example.com', source: 'Código Zen', date: '2024-02-29', status: 'Converted', funnel_id: 'sample-prod-1' },
                      { name: 'Ana López', email: 'ana.l@outlook.com', source: 'Restaurante Lleno', date: '2024-03-02', status: 'Hot', funnel_id: 'sample-prod-2' },
                      { name: 'Roberto Diaz', email: 'robert@gmail.com', source: 'Código Zen', date: '2024-03-02', status: 'Warm', funnel_id: 'sample-prod-1' },
                    ].map((lead, i) => (
                      <tr key={i} className="hover:bg-zinc-800/30 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-zinc-400">{lead.name[0]}</div>
                            <span className="text-sm font-medium">{lead.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-400 font-mono">{lead.email}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg text-[10px] font-bold w-fit mb-1">{lead.source}</span>
                            <span className="text-[9px] text-zinc-600 font-mono">ID: {lead.funnel_id}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-500">{lead.date}</td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                            lead.status === 'Hot' ? "bg-red-500/10 text-red-400" :
                            lead.status === 'Warm' ? "bg-orange-500/10 text-orange-400" : "bg-emerald-500/10 text-emerald-400"
                          )}>{lead.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-4xl mx-auto space-y-8">
              <h2 className="text-3xl font-bold">Configuración del <span className="text-emerald-500">Sistema</span></h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-zinc-900/50 p-8 rounded-3xl border border-zinc-800/50 space-y-6">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <Zap className="w-5 h-5 text-emerald-500" />
                    Estado de Integraciones
                  </h3>
                  <div className="space-y-4">
                    {[
                      { name: 'Supabase DB', status: supabase ? 'Conectado' : 'Pendiente', ok: !!supabase },
                      { name: 'Gemini AI API', status: process.env.GEMINI_API_KEY ? 'Conectado' : 'Pendiente', ok: !!process.env.GEMINI_API_KEY },
                      { name: 'Stripe API', status: 'Pendiente', ok: false },
                      { name: 'Resend Email', status: 'Pendiente', ok: false },
                    ].map((int, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-zinc-950/50 rounded-2xl border border-zinc-800/50">
                        <span className="text-sm font-medium text-zinc-300">{int.name}</span>
                        <div className="flex items-center gap-2">
                          <div className={cn("w-2 h-2 rounded-full", int.ok ? "bg-emerald-500" : "bg-zinc-700")} />
                          <span className={cn("text-xs font-bold uppercase tracking-widest", int.ok ? "text-emerald-400" : "text-zinc-500")}>{int.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-zinc-900/50 p-8 rounded-3xl border border-zinc-800/50 space-y-6">
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    <Settings className="w-5 h-5 text-emerald-500" />
                    Preferencias de IA
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Modelo Principal</label>
                      <select className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                        <option>Gemini 3 Flash (Recomendado)</option>
                        <option>Gemini 3.1 Pro</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Tono de Copywriting</label>
                      <select className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                        <option>Agresivo / Directo</option>
                        <option>Empático / Educativo</option>
                        <option>Urgente / Escasez</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-emerald-500/5 border border-emerald-500/20 p-8 rounded-3xl text-center">
                <p className="text-zinc-400 text-sm mb-4">Para activar todas las funciones, asegúrate de configurar las variables de entorno en el panel de Secrets de AI Studio.</p>
                <div className="flex justify-center gap-4">
                  <code className="bg-zinc-950 px-3 py-1 rounded-lg text-xs text-emerald-500 border border-emerald-500/20">VITE_SUPABASE_URL</code>
                  <code className="bg-zinc-950 px-3 py-1 rounded-lg text-xs text-emerald-500 border border-emerald-500/20">STRIPE_SECRET_KEY</code>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Funnel Previewer Overlay */}
        {previewProduct && (
          <FunnelPreviewer 
            product={previewProduct} 
            step={previewStep} 
            onStepChange={setPreviewStep}
            onClose={() => setPreviewProduct(null)} 
          />
        )}
      </main>
    </div>
  );
}
