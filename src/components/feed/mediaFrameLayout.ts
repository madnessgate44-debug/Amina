const BASE_MEDIA_FRAME_CLASSES =
  'rounded-3xl overflow-hidden shadow-2xl empty:hidden [&_figcaption]:hidden';
const WITH_MEDIA_CLASSES = 'bg-white text-slate-900';
const WITHOUT_MEDIA_CLASSES = 'bg-[#0b2a36] text-white border border-white/20';

export function reelMediaFrameClasses(hasMedia: boolean): string {
  const variantClasses = hasMedia ? WITH_MEDIA_CLASSES : WITHOUT_MEDIA_CLASSES;
  return `${BASE_MEDIA_FRAME_CLASSES} ${variantClasses}`;
}
