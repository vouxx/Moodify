import { memo } from 'react';
import Image, { StaticImageData } from 'next/image';
import Link from 'next/link';
import { TbPinFilled, TbPin } from 'react-icons/tb';
import { MdMusicNote } from 'react-icons/md';

interface LibraryItemProps {
  id?: string;
  coverimg: string | StaticImageData | null;
  plname: string;
  tracksTotal?: number;
  collapsed?: boolean;
  isPinned?: boolean;
  onTogglePin?: () => void;
}

export default memo(function LibraryItems({id, coverimg, plname, tracksTotal, collapsed, isPinned, onTogglePin}: LibraryItemProps) {
  const content = (
    <div className={`group/item text-lightgray text-sm leading-10 flex hover:bg-white/5 rounded-lg overflow-hidden transition-all duration-300 ease-in-out cursor-pointer relative ${collapsed ? 'justify-center p-0.5 mb-1' : 'flex-row flex-wrap p-1.5'}`}>
      <div className={`overflow-hidden rounded flex justify-center bg-lineblack shrink-0 ${collapsed ? 'w-10 h-10' : 'w-[48px] h-[48px]'}`}>
        {coverimg ? (
          <Image
            src={coverimg}
            alt={plname}
            width={48}
            height={48}
            className='object-cover w-full h-full'
          />
        ) : (
          <div className='w-full h-full flex items-center justify-center text-lightgray text-lg'><MdMusicNote /></div>
        )}
      </div>
      {!collapsed && (
        <>
          <div className='leading-none max-w-[calc(100%-48px-24px)] pl-3 flex flex-col justify-center'>
            <p className='w-full overflow-hidden whitespace-nowrap text-ellipsis mb-0.5 text-sm text-white'>{plname}</p>
            <p className='text-xs text-lightgray/70'>{tracksTotal !== undefined ? `${tracksTotal}곡` : "플레이리스트"}</p>
          </div>
          {onTogglePin && (
            <button
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); onTogglePin(); }}
              className={`absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded transition-all ${
                isPinned
                  ? 'text-pink opacity-100'
                  : 'text-lightgray opacity-0 group-hover/item:opacity-100 hover:text-white'
              }`}
              title={isPinned ? '고정 해제' : '고정'}
            >
              {isPinned ? <TbPinFilled size={18} /> : <TbPin size={18} />}
            </button>
          )}
        </>
      )}
    </div>
  );

  if (id) {
    return <Link href={`/playlist/${id}`} prefetch={false}>{content}</Link>;
  }

  return content;
})
