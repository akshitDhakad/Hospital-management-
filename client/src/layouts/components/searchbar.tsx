import type { BoxProps } from '@mui/material/Box';

import { useNavigate } from 'react-router-dom';
import { varAlpha } from 'minimal-shared/utils';
import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Input from '@mui/material/Input';
import Paper from '@mui/material/Paper';
import Slide from '@mui/material/Slide';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
import ListItemButton from '@mui/material/ListItemButton';
import ClickAwayListener from '@mui/material/ClickAwayListener';

import { api } from 'src/services/api';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const SEARCH_DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

type SearchResult = Awaited<ReturnType<typeof api.globalSearch>>;

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debouncedValue;
}

export function Searchbar({ sx, ...other }: BoxProps) {
  const theme = useTheme();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult | null>(null);

  const debouncedQuery = useDebounce(query.trim(), SEARCH_DEBOUNCE_MS);

  const runSearch = useCallback(async (q: string) => {
    if (q.length < MIN_QUERY_LENGTH) {
      setResults(null);
      return;
    }
    setLoading(true);
    try {
      const data = await api.globalSearch(q, 6);
      setResults(data);
    } catch {
      setResults(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debouncedQuery.length >= MIN_QUERY_LENGTH) {
      runSearch(debouncedQuery);
    } else {
      setResults(null);
    }
  }, [debouncedQuery, runSearch]);

  const handleOpen = useCallback(() => {
    setOpen(true);
    setQuery('');
    setResults(null);
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const handleClose = useCallback(() => {
    setOpen(false);
    setQuery('');
    setResults(null);
  }, []);

  const handleSelect = useCallback(
    (path: string) => {
      navigate(path);
      handleClose();
    },
    [navigate, handleClose]
  );

  const hasResults =
    results &&
    (results.patients.length > 0 ||
      results.staff.length > 0 ||
      results.opdRecords.length > 0 ||
      results.ipdAdmissions.length > 0);

  return (
    <ClickAwayListener onClickAway={handleClose}>
      <div>
        {!open && (
          <IconButton onClick={handleOpen}>
            <Iconify icon="eva:search-fill" />
          </IconButton>
        )}

        <Slide direction="down" in={open} mountOnEnter unmountOnExit>
          <Box
            sx={{
              top: 0,
              left: 0,
              right: 0,
              zIndex: 99,
              position: 'absolute',
              ...sx,
            }}
            {...other}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                px: { xs: 3, md: 5 },
                boxShadow: theme.vars.customShadows.z8,
                height: {
                  xs: 'var(--layout-header-mobile-height)',
                  md: 'var(--layout-header-desktop-height)',
                },
                backdropFilter: 'blur(6px)',
                WebkitBackdropFilter: 'blur(6px)',
                backgroundColor: varAlpha(theme.vars.palette.background.defaultChannel, 0.8),
              }}
            >
              <Input
                inputRef={inputRef}
                fullWidth
                disableUnderline
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search patients, staff, OPD, IPD…"
                startAdornment={
                  <InputAdornment position="start">
                    <Iconify width={20} icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                }
                sx={{ fontWeight: 'fontWeightBold' }}
              />
              <Button variant="contained" onClick={handleClose}>
                Close
              </Button>
            </Box>

            {open && (
              <Paper
                sx={{
                  mx: { xs: 3, md: 5 },
                  mt: 0,
                  maxHeight: 400,
                  overflow: 'auto',
                  boxShadow: theme.vars.customShadows.z20,
                }}
              >
                {loading && (
                  <Box sx={{ py: 3, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      Searching…
                    </Typography>
                  </Box>
                )}
                {!loading && query.length >= MIN_QUERY_LENGTH && !hasResults && (
                  <Box sx={{ py: 3, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      No results for &quot;{query}&quot;
                    </Typography>
                  </Box>
                )}
                {!loading && hasResults && results && (
                  <Box sx={{ py: 1 }}>
                    {results.patients.length > 0 && (
                      <Box sx={{ px: 2, pt: 1 }}>
                        <Typography variant="caption" color="text.secondary" fontWeight="bold">
                          Patients
                        </Typography>
                        {results.patients.map((p) => (
                          <ListItemButton
                            key={p.id}
                            onClick={() => handleSelect(`/patients`)}
                            sx={{ py: 1 }}
                          >
                            <Box>
                              <Typography variant="body2">
                                {p.firstName} {p.lastName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {p.uhid} · {p.mobile}
                              </Typography>
                            </Box>
                          </ListItemButton>
                        ))}
                      </Box>
                    )}
                    {results.staff.length > 0 && (
                      <Box sx={{ px: 2, pt: 1 }}>
                        <Typography variant="caption" color="text.secondary" fontWeight="bold">
                          Staff
                        </Typography>
                        {results.staff.map((s) => (
                          <ListItemButton
                            key={s.id}
                            onClick={() => handleSelect('/admin')}
                            sx={{ py: 1 }}
                          >
                            <Box>
                              <Typography variant="body2">
                                {s.firstName} {s.lastName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {s.employeeId}
                                {s.designation ? ` · ${s.designation}` : ''}
                              </Typography>
                            </Box>
                          </ListItemButton>
                        ))}
                      </Box>
                    )}
                    {results.opdRecords.length > 0 && (
                      <Box sx={{ px: 2, pt: 1 }}>
                        <Typography variant="caption" color="text.secondary" fontWeight="bold">
                          OPD
                        </Typography>
                        {results.opdRecords.map((r) => (
                          <ListItemButton
                            key={r.id}
                            onClick={() => handleSelect('/opd')}
                            sx={{ py: 1 }}
                          >
                            <Box>
                              <Typography variant="body2">
                                Token #{r.tokenNumber} · {r.patientName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(r.consultationDate).toLocaleDateString()}
                              </Typography>
                            </Box>
                          </ListItemButton>
                        ))}
                      </Box>
                    )}
                    {results.ipdAdmissions.length > 0 && (
                      <Box sx={{ px: 2, pt: 1 }}>
                        <Typography variant="caption" color="text.secondary" fontWeight="bold">
                          IPD
                        </Typography>
                        {results.ipdAdmissions.map((a) => (
                          <ListItemButton
                            key={a.id}
                            onClick={() => handleSelect('/ipd')}
                            sx={{ py: 1 }}
                          >
                            <Box>
                              <Typography variant="body2">
                                {a.admissionNumber} · {a.patientName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {a.status}
                              </Typography>
                            </Box>
                          </ListItemButton>
                        ))}
                      </Box>
                    )}
                  </Box>
                )}
              </Paper>
            )}
          </Box>
        </Slide>
      </div>
    </ClickAwayListener>
  );
}
