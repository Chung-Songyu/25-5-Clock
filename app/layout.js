// Metadata
export const metadata = {
    title: '25 + 5 Clock',
    charset: 'utf-8',
    description: 'Session timer'
};

// Viewport
export const viewport = {
    width: 'device-width',
    initialScale: 1
};

// {children} is <Home /> (from /app/page.js) when visiting the url endpoint /.
// {children} is <About /> (from /app/about/page.js, if it exists) when visiting the url endpoint /about.
export default function RootLayout({ children }) {
    return (
        <html>
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            </head>
            {children}
        </html>
    );
}