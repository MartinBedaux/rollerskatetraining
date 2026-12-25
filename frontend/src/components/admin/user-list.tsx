import type { User } from '../../types/user';
import { getTranslations } from 'next-intl/server';

type UserListProps = {
  title: string;
  users: User[];
};

export async function UserList({ title, users }: UserListProps) {
  const t = await getTranslations('Admin.Lessons.UserList');

  return (
    <div>
      <h4 className="font-bold">{title}</h4>
      <ul>
        {users.length === 0 ? (
          <li>{t('empty')}</li>
        ) : (
          <>
            <li key="header">
              <div className="flex space-x-2 justify-between font-bold italic">
                <div>{t('name')}</div>
                <div>{t('needsSkates')}?</div>
              </div>
            </li>
            {users.map((user) => (
              <li key={user.id}>
                <div className="flex space-x-2 justify-between">
                  <div>
                    {/* filter out null values and add spaces */}
                    {[user.firstName, user.middleName, user.lastName]
                      .filter(Boolean)
                      .join(' ')}
                  </div>
                  <div>{user.hasOwnSkates ? '-' : user.shoeSize}</div>
                </div>
              </li>
            ))}
          </>
        )}
      </ul>
    </div>
  );
}