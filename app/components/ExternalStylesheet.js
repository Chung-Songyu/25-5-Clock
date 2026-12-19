// Use this component to inject external stylesheets (e.g. Bootstrap) to the different pages
export default function ExternalStylesheet({ href, integrity, crossOrigin }) {
    return (
        <link rel="stylesheet" href={href} integrity={integrity} crossOrigin={crossOrigin} />
    );
}