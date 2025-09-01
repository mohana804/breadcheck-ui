/* eslint-disable no-unused-vars */
import React from 'react';

import { Flex } from 'antd';
import { isEmpty } from 'lodash';
import { v4 } from 'uuid';

import { Collapse, CollapseProps } from './Collapse';
import { Progress } from './Progress';
import Segmented from '../custom/Segmented';

export enum ScrollSpyType {
  SEGMENT = 'segment',
  PROGRESS = 'progress'
}
export type ScrollSpyProps = {
  type?: ScrollSpyType;
  sections: { id: string; name: string; collapseProps?: Omit<CollapseProps, 'title'> }[];
  children?: React.ReactNode[];
  fullName?: boolean;
  childRenderer?: 'collapse';
};
export const ScrollSpy: React.FC<ScrollSpyProps> = ({
  type = ScrollSpyType.SEGMENT,
  sections,
  children,
  fullName,
  childRenderer
}) => {
  const wrapperId = React.useRef(`section-wrapper-${v4()}`);
  // STATES
  const [active, setActive] = React.useState('');

  // EFFECTS
  React.useEffect(() => {
    if (!isEmpty(sections)) setActive(sections[0].id);
  }, [sections]);

  React.useEffect(() => {
    const container = document.querySelector(`#${wrapperId.current}`) as HTMLElement;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => {
        container.removeEventListener('scroll', handleScroll);
      };
    }

    // handleScroll
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // METHODS
  const handleScroll = React.useCallback(() => {
    const container = document.querySelector(`#${wrapperId.current}`) as HTMLElement;
    if (!container) return;

    // eslint-disable-next-line no-undef
    const sectionElements = container.querySelectorAll('.section') as NodeListOf<HTMLElement>;
    const containerTop = container.scrollTop;
    const containerHeight = container.clientHeight;

    let lastFullyVisibleSectionId: string | null = null;

    sectionElements.forEach((section) => {
      const sectionTop = section.offsetTop - container.offsetTop;
      const sectionBottom = sectionTop + section.offsetHeight;

      const isFullyVisible = sectionTop >= containerTop && sectionBottom <= containerTop + containerHeight;

      if (isFullyVisible) {
        const id = section.getAttribute('id');
        if (id) {
          lastFullyVisibleSectionId = id;
        }
      }
    });

    if (lastFullyVisibleSectionId) {
      setActive(lastFullyVisibleSectionId);
    }
  }, []);

  const scrollToSection = (id: string) => {
    setActive(id);
    const section = document.getElementById(id);
    const container = document.querySelector(`#${wrapperId.current}`) as HTMLElement;
    container.removeEventListener('scroll', handleScroll);
    if (section && container) {
      const offsetTop = section.offsetTop - container.offsetTop;
      container.scrollTo({
        behavior: 'smooth',
        top: offsetTop
      });
      setTimeout(() => {
        container.addEventListener('scroll', handleScroll);
      }, 1000);
    }
  };

  const mapTypeHeight = {
    [ScrollSpyType.SEGMENT]: '43px',
    [ScrollSpyType.PROGRESS]: '24px'
  };
  const segmentedOptions = sections.map((section) => ({
    label: section.name,
    value: section.id
  }));
  return (
    <Flex vertical className="gap-3 h-full">
      <div style={{ height: mapTypeHeight[type] }}>
        {type === ScrollSpyType.SEGMENT && (
          <Segmented
            className="mx-auto"
            size="large"
            value={active}
            options={segmentedOptions}
            onChange={(id) => scrollToSection(id as string)}
          />
        )}

        {type === ScrollSpyType.PROGRESS && (
          <Progress items={sections} current={active} fullName={fullName} onClickItem={scrollToSection} />
        )}
      </div>

      {children && (
        <div
          id={wrapperId.current}
          style={{ height: `calc(100% - ${mapTypeHeight[type]} - 12px)` }}
          className="overflow-auto"
        >
          {children.map((child, index) => {
            const { id, name } = sections[index];

            return (
              <div
                id={id}
                key={id}
                // style={{ paddingBottom: index === children.length - 1 ? 'calc(100%)' : '' }}
                className={`section ${index < children.length - 1 ? 'mb-4' : ''}`}
              >
                {!childRenderer && child}
                {childRenderer === 'collapse' && (
                  <Collapse title={name} {...sections[index].collapseProps}>
                    {child}
                  </Collapse>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Flex>
  );
};
