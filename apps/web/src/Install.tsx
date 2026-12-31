import { Copy } from './ui';

/** The npm command to run once, with a button that copies it. */
export const Install = ({ command, say }: { command: string; say(m: string): void }) => (
  <div className="install">
    <code>{command}</code>
    <button type="button" className="ghost-button" aria-label="Copy install command" onClick={async () => { try { await navigator.clipboard.writeText(command); say('Install command copied'); } catch { say('Copy was blocked. Select the command instead.'); } }}><Copy size={20} /></button>
  </div>
);
