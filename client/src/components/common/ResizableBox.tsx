import React, { useEffect, useState } from 'react';

import { theme } from 'antd';
import { Resizable } from 'react-resizable';

type Props = {
  children: React.ReactNode;
  initialWidth: number;
  toggleExpand?: {
    isExpanded: boolean;
    minWidth: number;
    maxWidth: number;
  };
  placement?: 'left' | 'right';
  minConstraints?: [number, number];
  maxConstraints?: [number, number];
  onCallbacks?: (width: number) => void; // eslint-disable-line
};

const ResizableBox: React.FC<Props> = ({
  initialWidth,
  minConstraints = [200, Infinity],
  maxConstraints = [500, Infinity],
  toggleExpand,
  placement = 'right',
  children,
  onCallbacks
}) => {
  const { token }: any = theme.useToken();
  const [width, setWidth] = useState(initialWidth);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    if (toggleExpand) {
      if (toggleExpand.isExpanded) {
        setWidth(toggleExpand.maxWidth);
        onCallbacks?.(toggleExpand.maxWidth);
        setHide(false);
      } else {
        setWidth(toggleExpand.minWidth);
        onCallbacks?.(toggleExpand.minWidth);
        if (toggleExpand.minWidth === 0) {
          setHide(true);
        }
      }
    }
  }, [toggleExpand?.isExpanded]); //eslint-disable-line

  const handleResize = (e: any, { size }: any) => {
    setWidth(size.width);
  };

  const handleResizeStop = (e: any, { size }: any) => {
    onCallbacks?.(size.width);
  };

  return (
    <Resizable
      width={width}
      height={Infinity}
      handle={
        <div
          className={`w-[1px] px-0.5 cursor-ew-resize h-full absolute top-0 ${hide ? 'hidden' : ''} ${placement === 'right' ? 'right-0' : 'left-0'}`}
          style={
            placement === 'right'
              ? { borderRight: `1px solid ${token.colorBorder}` }
              : { borderLeft: `1px solid ${token.colorBorder}` }
          }
        />
      }
      onResize={handleResize}
      onResizeStop={handleResizeStop}
      className="overflow-hidden h-full"
      resizeHandles={placement === 'right' ? ['e'] : ['w']}
      minConstraints={minConstraints}
      maxConstraints={maxConstraints}
      draggableOpts={{ enableUserSelectHack: false }}
    >
      <div className="relative h-full" style={{ width }}>
        {children}
      </div>
    </Resizable>
  );
};

export default ResizableBox;
