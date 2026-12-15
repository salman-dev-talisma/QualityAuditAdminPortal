import React from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Paper, Box, Typography, Stack, Pagination, PaginationItem, 
  Chip, Skeleton, IconButton, Tooltip
} from '@mui/material';
import { 
  ArrowBack, ArrowForward, ArrowUpward, ArrowDownward, SwapVert, 
  EditOutlined, DeleteOutline, CheckCircle, Cancel, Description 
} from '@mui/icons-material';

const CustomTable = ({ data, loading, page, pageSize, total, onSort, sortField, sortOrder, onPageChange, onEdit, onDelete }) => {
  const totalPages = Math.ceil(total / pageSize);

const headers = [
    { label: 'DbId (Customer)', field: 'name', width: '25%' },
    { label: 'Allowed URLs', field: 'value', width: '35%', sortable: false },
    { label: 'Validity', field: 'activationDate', width: '20%' }, 
    { label: 'Status', field: 'enabled', width: '10%' },
    { label: 'Actions', field: 'action', width: '10%', sortable: false }
  ];

  const getSortIcon = (field) => {
    if (sortField !== field) return <SwapVert sx={{ fontSize: 16, ml: 0.5, color: '#344054' }} />;
    return sortOrder === 'asc' ? <ArrowUpward sx={{ fontSize: 16, ml: 0.5 }} /> : <ArrowDownward sx={{ fontSize: 16, ml: 0.5 }} />;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  const getValidityString = (start, end) => {
      const s = formatDate(start);
      const e = formatDate(end);
      if (!s && !e) return '-';
      return `${s || '...'} - ${e || 'Forever'}`;
  };

  const ActionBtn = ({ children, onClick, color }) => (
      <IconButton 
        onClick={onClick}
        size="small"
        sx={{ 
            border: '1px solid #2684fc', 
            borderRadius: '6px', 
            p: 0.5,
            color: color || '#2684fc',
            '&:hover': {color:'#233040', backgroundColor: '#fff', borderColor: '#233040' }
        }}
      >
        {children}
      </IconButton>
  );

  return (
    <>
      <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #EAECF0', borderRadius: '8px' }}>
        <Table sx={{ minWidth: 900 }}> 
          <TableHead sx={{ backgroundColor: '#F9FAFB' }}>
            <TableRow>
              {headers.map(({ label, field, width, sortable = true }) => (
                <TableCell
                  key={field}
                  onClick={() => sortable && !loading && onSort(field)}
                  sx={{
                    width,
                    fontSize: '12px', fontWeight: 800, color: '#344054',
                    cursor: sortable && !loading ? 'pointer' : 'default',
                    userSelect: 'none',
                    whiteSpace: 'nowrap', 
                    '&:hover': { backgroundColor: sortable && !loading ? '#F2F4F7' : 'inherit' },
                    borderBottom: '1px solid #EAECF0'
                  }}
                >
                  <Stack direction="row" alignItems="center">
                    {label}
                    {sortable && getSortIcon(field)}
                  </Stack>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              Array.from({ length: pageSize }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton width="80%" /></TableCell>
                  <TableCell><Skeleton width="60%" /></TableCell>
                  <TableCell><Skeleton width="70%" /></TableCell>
                  <TableCell><Skeleton width="70%" /></TableCell>
                  <TableCell><Skeleton width="50%" /></TableCell>
                  <TableCell><Skeleton width="40%" borderRadius={16} /></TableCell>
                  <TableCell><Skeleton width="30%" /></TableCell>
                </TableRow>
              ))
            ) : data.length > 0 ? (
              data.map((row) => (
                <TableRow key={row.DbId} hover sx={{ transition: 'all 0.2s' }}>
                  <TableCell sx={{ fontSize: '14px', fontWeight: 500, color: '#101828',borderBottom: '1px solid #EAECF0' }}>
                    {row.DbId}
                  </TableCell>
                  <TableCell sx={{ color: '#233040', fontSize: '14px', borderBottom: '1px solid #EAECF0' }}>
                    <Stack direction="row" alignItems="center" gap={0.5}>
                        {row.AllowedUrls?.length > 0 ? (
                           <Chip 
                             label={row.AllowedUrls[0]} 
                             size="small" 
                             variant="outlined" 
                             sx={{ bgcolor: '#fff', fontSize: '12px', maxWidth: '400px' }} 
                           />
                        ) : <Typography variant="caption" color="textSecondary">-</Typography>}
                        {row.AllowedUrls?.length > 1 && (
                            <Tooltip 
                              title={
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, p: 0.5 }}>
                                    {row.AllowedUrls.slice(1).map((u, i) => (
                                        <Typography key={i} variant="caption" sx={{ color: '#fff' }}>• {u}</Typography>
                                    ))}
                                </Box>
                              } 
                              arrow placement="top"
                            >
                                <Chip 
                                  label={`+${row.AllowedUrls.length - 1}`} 
                                  size="small" 
                                  sx={{ 
                                    bgcolor: '#F2F4F7', 
                                    color: '#344054', 
                                    fontSize: '11px', 
                                    fontWeight: 600, 
                                    height: '20px',
                                    cursor: 'help' 
                                  }} 
                                />
                            </Tooltip>
                        )}
                    </Stack>
                  </TableCell>
                  {/* <TableCell sx={{ color: '#475467', fontSize: '13px' }}>
                    {formatDate(row.ValidFrom)}
                  </TableCell>
                  <TableCell sx={{ color: '#475467', fontSize: '13px' }}>
                    {formatDate(row.ValidUntil)}
                  </TableCell>
                  <TableCell sx={{ color: '#475467', fontSize: '13px', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    <Tooltip title={row.Description || ''} arrow>
                        <span>{row.Description || '-'}</span>
                    </Tooltip>
                  </TableCell> */}
                  <TableCell sx={{ color: '#475467', fontSize: '14px', borderBottom: '1px solid #EAECF0' }}>
                    {getValidityString(row.ValidFrom, row.ValidUntil)}
                  </TableCell>
                  <TableCell sx={{ color: '#475467', fontSize: '14px', borderBottom: '1px solid #EAECF0' }}>
          {row.IsActive 
                        ? <Chip label="Active" size="small" sx={{ bgcolor: '#ECFDF3', color: '#027A48', borderRadius: '16px', fontWeight: 500, height: '24px', px: 0.5 }} />
                        : <Chip label="Disabled" size="small" sx={{ bgcolor: '#FEF3F2', color: '#B42318', borderRadius: '16px', fontWeight: 500, height: '24px', px: 0.5 }} />
                    }
                  </TableCell>
                  <TableCell sx={{ color: '#475467', fontSize: '14px', borderBottom: '1px solid #EAECF0' }}>
                    <Stack direction="row" gap={1}>
                        <ActionBtn onClick={() => onEdit(row)} ><EditOutlined fontSize="xs" /></ActionBtn>
                        <ActionBtn onClick={() => onDelete(row.DbId)} ><DeleteOutline fontSize="xs" /></ActionBtn>
                        </Stack>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                  <Stack alignItems="center" spacing={1}>
                    <Box sx={{ p: 2, borderRadius: '50%', backgroundColor: '#F2F4F7' }}>
                      <Description sx={{ fontSize: 24, color: '#667085' }} />
                    </Box>
                    <Typography sx={{ fontWeight: 500, color: '#101828' }}>No configurations found</Typography>
                    <Typography sx={{ fontSize: 12, color: '#667085' }}>Try adjusting your search terms.</Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {!loading && total > 0 && (
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 2, px: 1 }}>
          <Typography fontSize="13px" color="#344054" fontWeight={500}>
            Page {page} of {totalPages}
          </Typography>
          <Pagination
            count={totalPages}
            page={page}
            onChange={(e, v) => onPageChange(v)}
            shape="rounded"
            size="small"
            renderItem={(item) => (
              <PaginationItem
                slots={{ previous: ArrowBack, next: ArrowForward }}
                {...item}
                sx={{
                  fontSize: '13px', fontWeight: 500,
                  '&.Mui-selected': { bgcolor: '#fff', border: '1px solid #D0D5DD', color: '#182230', '&:hover': { bgcolor: '#F9FAFB' } }
                }}
              />
            )}
          />
        </Stack>
      )}
    </>
  );
};

export default CustomTable;