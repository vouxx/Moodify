import { memo } from 'react';
import Image, { StaticImageData } from 'next/image';
import Link from 'next/link';

interface LibraryItemProps {
  id?: string;
  coverimg: string | StaticImageData | null;
  plname: string;
  listattr: string;
  usename: string;
  collapsed?: boolean;
}

export default memo(function LibraryItems({id, coverimg, plname, listattr, usename, collapsed}: LibraryItemProps) {
  const content = (
    <div className={`text-lightgray text-sm leading-10 flex hover:bg-white/5 rounded-lg overflow-hidden transition-all duration-300 ease-in-out cursor-pointer ${collapsed ? 'justify-center p-0.5 mb-1' : 'flex-row flex-wrap p-1.5'}`}>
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
          <div className='w-full h-full flex items-center justify-center text-lightgray text-lg'>♪</div>
        )}
      </div>
      {!collapsed && (
        <div className='leading-none max-w-[calc(100%-48px)] pl-3 flex flex-col justify-center'>
          <p className='w-full overflow-hidden whitespace-nowrap text-ellipsis mb-0.5 text-sm text-white'>{plname}</p>
          <p className='flex flex-row justify-start items-center'><span className='inline-block max-w-[73px] overflow-hidden whitespace-nowrap text-ellipsis'>{listattr}</span> • <span className='inline-block max-w-[68px] overflow-hidden whitespace-nowrap text-ellipsis'>{usename}</span></p>
        </div>
      )}
    </div>
  );

  if (id) {
    return <Link href={`/playlist/${id}`}>{content}</Link>;
  }

  return content;
})
