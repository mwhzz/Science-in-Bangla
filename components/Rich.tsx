/** lib/tex.ts থেকে তৈরি HTML দেখায়। লেখা শুধু আমাদের নিজের content/ ফোল্ডার থেকে আসে। */
export const Prose = ({ html }: { html: string }) => <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
export const Tx = ({ html }: { html: string }) => <span dangerouslySetInnerHTML={{ __html: html }} />;
