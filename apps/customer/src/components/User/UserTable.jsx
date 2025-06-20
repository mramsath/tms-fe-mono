import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
} from '@mui/material';

const UserTable = ({ users }) => (
  <TableContainer component={Paper}>
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>
            <b>Username</b>
          </TableCell>
          <TableCell>
            <b>First Name</b>
          </TableCell>
          <TableCell>
            <b>Last Name</b>
          </TableCell>
          <TableCell>
            <b>Email</b>
          </TableCell>
          <TableCell>
            <b>Tenant ID</b>
          </TableCell>
          <TableCell>
            <b>Realm Role</b>
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {users && users.length > 0 ? (
          users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.username}</TableCell>
              <TableCell>{user.firstName}</TableCell>
              <TableCell>{user.lastName}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                {user.attributes && user.attributes.tenet_id
                  ? user.attributes.tenet_id.join(', ')
                  : ''}
              </TableCell>
              <TableCell>
                {user.realmRoles ? user.realmRoles.join(', ') : ''}
              </TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={6}>
              <Typography align="center" color="text.secondary">
                No users found.
              </Typography>
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  </TableContainer>
);

export default UserTable;
