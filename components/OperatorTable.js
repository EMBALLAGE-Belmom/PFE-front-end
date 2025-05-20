'use client';
import { Button } from 'flowbite-react';
import { Table, TableBody, TableCell, TableHead, TableHeadCell, TableRow } from "flowbite-react";
export default function OperatorTable({ operators, onDelete }) {
  return (
    <Table hoverable>
      <TableHead>
        <TableHeadCell>Nom</TableHeadCell>
        <TableHeadCell>Prénom</TableHeadCell>
        <TableHeadCell>Email</TableHeadCell>
        <TableHeadCell>Téléphone</TableHeadCell>
        <TableHeadCell>Actions</TableHeadCell>
      </TableHead>
      <TableBody className="divide-y">
        {operators.map((operator) => (
          <TableRow key={operator.id} className="bg-white">
            <TableCell>{operator.nom}</TableCell>
            <TableCell>{operator.prenom}</TableCell>
            <TableCell>{operator.email}</TableCell>
            <TableCell>{operator.telephone}</TableCell>
            <TableCell>
              <Button
                size="xs"
                color="failure"
                onClick={() => onDelete(operator.id)}
              >
                Delete
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}