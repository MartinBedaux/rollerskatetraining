import { User } from '@/types/user';

type UserListProps = {
  title: string;
  users: User[];
};

export function UserList({ title, users }: UserListProps) {
  return (
    <div>
      <h4 className="font-bold">{title}</h4>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {/* filter out null values and add spaces */}
            {[user.firstName, user.middleName, user.lastName]
              .filter(Boolean)
              .join(" ")} 
          </li>
        ))}
      </ul>
    </div>
  );
}