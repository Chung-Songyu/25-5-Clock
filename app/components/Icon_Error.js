import Image from 'next/image'

export default function Error() {
    return (
        <Image
            src="/icons/triangle-exclamation-solid-full.svg"
            width={20}
            height={20}
            alt="Error"
        />
    )
}