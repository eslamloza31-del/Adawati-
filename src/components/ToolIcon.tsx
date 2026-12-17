import {
  ArrowLeftRight,
  FileText,
  ImageDown,
  KeyRound,
  Mail,
  QrCode,
} from 'lucide-react';
import type { ToolMeta } from '../config/site';

export function ToolIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: ToolMeta['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'Mail':
      return <Mail className={className} aria-hidden="true" />;
    case 'QrCode':
      return <QrCode className={className} aria-hidden="true" />;
    case 'ImageDown':
      return <ImageDown className={className} aria-hidden="true" />;
    case 'KeyRound':
      return <KeyRound className={className} aria-hidden="true" />;
    case 'FileText':
      return <FileText className={className} aria-hidden="true" />;
    case 'ArrowLeftRight':
      return <ArrowLeftRight className={className} aria-hidden="true" />;
  }
}
