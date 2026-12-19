//// Import libraries and files
import './error.scss';
// Font
import { Akaya_Telivigala } from 'next/font/google';
const akayaTelivigala = Akaya_Telivigala({
    weight: ['400']
});

export default function NotFound() {
    return (
        <>
            <body className={akayaTelivigala.className}>
                <div>
                    <div id="pageNotFound">Page Not Found</div>
                    <p id="returnToHomepage">
                        <a href="/">Return to homepage</a>
                    </p>
                </div>
            </body>
        </>
    );
}