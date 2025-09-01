/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';

import { CrownOutlined } from '@ant-design/icons';
import { isEmpty } from 'lodash';

import Empty from '@/components/custom/Empty';
import { ApiPathNames } from '@/constants/entity';
import { useGetAllRbacObjectsQuery } from '@/redux/actions';

// TypeScript interfaces
interface Role {
  name: string;
  isAdmin: boolean;
}

interface Person {
  id: string;
  name: string;
  email: string;
  roles: string[];
  subordinates: Person[];
}

interface PersonCardProps {
  person: Person;
  level?: number;
  isLast?: boolean;
}

interface HierarchicalStructureProps {
  userId: string;
}

const PersonCard: React.FC<PersonCardProps> = ({ person, level = 0, isLast = false }) => {
  const isAdmin: boolean = person.roles.some((role: string) => role.includes('Super Administrator'));

  // Generate initials from name
  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map((word: string) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const cardStyles: Record<number, string> = {
    0: 'bg-gradient-to-br from-blue-500 to-blue-600', // Top level
    1: 'bg-gradient-to-br from-blue-500 to-blue-600', // Level 1
    2: 'bg-gradient-to-br from-blue-500 to-blue-600', // Level 2
    3: 'bg-gradient-to-br from-purple-500 to-purple-600', // Level 3
    4: 'bg-gradient-to-br from-purple-500 to-purple-600' // Level 4+
  };

  const getCardStyle = (level: number): string => cardStyles[Math.min(level, 4)] || cardStyles[4];

  const cardWidth = 192; // 48 * 4 = 192px (w-48)
  const cardGap = 24; // 6 * 4 = 24px (gap-6)
  const totalChildWidth =
    person.subordinates.length > 0
      ? person.subordinates.length * cardWidth + (person.subordinates.length - 1) * cardGap
      : 0;

  return (
    <div className="flex flex-col items-center relative">
      {/* Person Card */}
      <div
        className={`${getCardStyle(level)} rounded-xl p-4 text-white shadow-lg w-48 mb-6 transform hover:scale-105 transition-all duration-200`}
      >
        <div className="flex flex-col items-center text-center space-y-2">
          {/* Avatar with Crown */}
          <div className="relative">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-gray-700 font-semibold text-sm">
              {getInitials(person.name)}
            </div>
            {isAdmin && (
              <div className="absolute -top-1 -right-1">
                <div className="w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center">
                  <CrownOutlined className="text-yellow-800 text-xs" />
                </div>
              </div>
            )}
          </div>

          {/* Name */}
          <h3 className="font-semibold text-sm leading-tight">{person.name}</h3>

          {/* Email */}
          <p className="text-xs opacity-90 truncate w-full px-2">{person.email}</p>

          {/* Roles */}
          <div className="flex flex-wrap gap-1 justify-center">
            {person.roles.map((role: string, idx: number) => (
              <div
                key={idx}
                className={`text-xs px-2 py-1 rounded-full ${
                  role.includes('Super Administrator') ? 'bg-yellow-200 text-yellow-800' : 'bg-blue-100 text-blue-800'
                }`}
              >
                {role.includes('Super Administrator') ? 'Admin' : 'Default User'}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Connection Lines and Subordinates */}
      {person.subordinates && person.subordinates.length > 0 && (
        <div className="relative flex flex-col items-center">
          {/* Vertical line down from parent */}
          <div className="w-px h-8 bg-gray-400 -mt-6"></div>

          {/* Horizontal connector line for multiple children */}
          {person.subordinates.length > 1 && (
            <div className="relative w-full flex justify-center">
              {/* Calculate positions for horizontal line */}
              <div
                className="h-px bg-gray-400 relative"
                style={{
                  width: `${(person.subordinates.length - 1) * (cardWidth + cardGap)}px`
                }}
              >
                {/* Vertical drop lines to each child - positioned at card centers */}
                {person.subordinates.map((_: Person, idx: number) => {
                  // Position at the center of each card
                  const position = idx * (cardWidth + cardGap);
                  return (
                    <div
                      key={idx}
                      className="absolute w-px h-8 bg-gray-400 top-0"
                      style={{
                        left: `${position}px`
                      }}
                    ></div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Single child vertical line */}
          {person.subordinates.length === 1 && <div className="w-px h-8 bg-gray-400"></div>}

          {/* Subordinates Row */}
          <div className="flex justify-center items-start gap-6 mt-8">
            {person.subordinates.map((subordinate: Person, idx: number) => (
              <PersonCard
                key={subordinate.id}
                person={subordinate}
                level={level + 1}
                isLast={idx === person.subordinates.length - 1}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const HierarchicalStructure: React.FC<HierarchicalStructureProps> = ({ userId }) => {
  const hierarchuDataQuery = useGetAllRbacObjectsQuery({
    pathName: `${ApiPathNames.Rbac.user}/hierarchy?userId=${userId}`
  });

  const [organizationData, setOrganizationData] = useState<any>(null);

  useEffect(() => {
    if (hierarchuDataQuery?.isSuccess && hierarchuDataQuery?.data) {
      setOrganizationData(hierarchuDataQuery.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {!isEmpty(organizationData) ? (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8">
              <h4 className="text-3xl font-bold text-gray-800 mb-2">Hierarchical Structure</h4>
            </div>

            {/* Organization Chart */}
            <div className="overflow-x-auto">
              <div className="min-w-fit flex justify-center py-8">
                <PersonCard person={organizationData} level={0} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <Empty description="No hierarchical data found for this user." />
      )}
    </>
  );
};

export default HierarchicalStructure;
