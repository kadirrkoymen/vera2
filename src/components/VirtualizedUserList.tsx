import React, { memo, useMemo } from 'react';
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';
import { Heart, X, Star, MapPin, Briefcase, Shield } from 'lucide-react';

interface User {
  id: string;
  name: string;
  age: number;
  city: string;
  profession: string;
  photo: string;
  compatibility: number;
  distance: string;
  isOnline: boolean;
  isVerified: boolean;
}

interface VirtualizedUserListProps {
  users: User[];
  onLike: (userId: string) => void;
  onPass: (userId: string) => void;
  onViewProfile: (userId: string) => void;
  itemHeight?: number;
}

// Memoized user card component for performance
const UserCard = memo<{
  user: User;
  onLike: (userId: string) => void;
  onPass: (userId: string) => void;
  onViewProfile: (userId: string) => void;
}>(({ user, onLike, onPass, onViewProfile }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mx-4 mb-4">
      <div className="flex items-center space-x-4">
        <div className="relative flex-shrink-0">
          <img
            src={user.photo}
            alt={user.name}
            className="w-16 h-16 rounded-full object-cover"
            loading="lazy"
          />
          {user.isOnline && (
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
          )}
          {user.isVerified && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
              <Shield className="w-3 h-3 text-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="font-semibold text-gray-900 truncate">{user.name}, {user.age}</h3>
            <div className="flex items-center space-x-1 text-xs text-green-600">
              <Star className="w-3 h-3" fill="currentColor" />
              <span>%{user.compatibility}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-3 text-sm text-gray-600 mb-2">
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span>{user.distance}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Briefcase className="w-3 h-3" />
              <span className="truncate">{user.profession}</span>
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => onPass(user.id)}
              className="flex-1 bg-gray-100 text-gray-700 py-2 px-3 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors flex items-center justify-center space-x-1"
            >
              <X className="w-4 h-4" />
              <span>Geç</span>
            </button>
            <button
              onClick={() => onViewProfile(user.id)}
              className="bg-blue-100 text-blue-700 py-2 px-3 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
            >
              Profil
            </button>
            <button
              onClick={() => onLike(user.id)}
              className="flex-1 bg-green-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center justify-center space-x-1"
            >
              <Heart className="w-4 h-4" />
              <span>Beğen</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

UserCard.displayName = 'UserCard';

const VirtualizedUserList: React.FC<VirtualizedUserListProps> = ({
  users,
  onLike,
  onPass,
  onViewProfile,
  itemHeight = 120
}) => {
  // Memoize the row renderer for performance
  const Row = useMemo(() => {
    return memo<{ index: number; style: React.CSSProperties }>(({ index, style }) => {
      const user = users[index];
      
      if (!user) return null;
      
      return (
        <div style={style}>
          <UserCard
            user={user}
            onLike={onLike}
            onPass={onPass}
            onViewProfile={onViewProfile}
          />
        </div>
      );
    });
  }, [users, onLike, onPass, onViewProfile]);

  if (users.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <Heart className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-600 mb-2">
            Henüz kullanıcı yok
          </h3>
          <p className="text-gray-500">
            Yakında yeni kişiler görünecek
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <AutoSizer>
        {({ height, width }) => (
          <List
            height={height}
            width={width}
            itemCount={users.length}
            itemSize={itemHeight}
            overscanCount={5} // Render 5 extra items for smooth scrolling
          >
            {Row}
          </List>
        )}
      </AutoSizer>
    </div>
  );
};

export default VirtualizedUserList;