import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, } from 'react-native';
import { Icon } from './Icon';
export const QuestionPaletteModal = ({ visible, onClose, questions, currentIndex, answers, bookmarks, revealMode, theme, onSelect, }) => {
    const bookmarkSet = new Set(bookmarks);
    return (<Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: theme.surface }]} onPress={() => { }}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>
              Question Navigator ({questions.length})
            </Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Icon name="x" size={20} color={theme.textMuted}/>
            </Pressable>
          </View>

          <View style={styles.legendRow}>
            {revealMode ? (<>
                <LegendDot color={theme.success} label="Correct" text={theme.textMuted}/>
                <LegendDot color={theme.danger} label="Wrong" text={theme.textMuted}/>
              </>) : (<LegendDot color={theme.primary} label="Answered" text={theme.textMuted}/>)}
            <LegendDot color={theme.border} label="Unseen" text={theme.textMuted}/>
            <LegendDot color={theme.warning} label="Critical" text={theme.textMuted}/>
          </View>

          <ScrollView contentContainerStyle={styles.grid}>
            {questions.map((q, idx) => {
            const sel = answers[q.id];
            const isCurrent = idx === currentIndex;
            let bg = theme.inputBg;
            let txt = theme.textMuted;
            let border = isCurrent ? theme.primary : theme.border;
            if (sel) {
                if (revealMode && q.answer !== null) {
                    const ok = sel === q.answer;
                    bg = ok ? theme.success : theme.danger;
                    txt = '#FFFFFF';
                    border = bg;
                }
                else {
                    bg = theme.primary;
                    txt = '#FFFFFF';
                    border = bg;
                }
            }
            return (<Pressable key={q.id} onPress={() => {
                    onSelect(idx);
                    onClose();
                }} style={[
                    styles.cell,
                    {
                        backgroundColor: bg,
                        borderColor: isCurrent ? theme.text : border,
                        borderWidth: isCurrent ? 2.5 : 1,
                    },
                ]}>
                  <Text style={[styles.cellText, { color: txt }]}>
                    {idx + 1}
                  </Text>
                  {q.importance_level === 'CRITICAL' && !sel && (<View style={[
                        styles.dot,
                        { backgroundColor: theme.warning },
                    ]}/>)}
                  {bookmarkSet.has(q.id) && (<View style={[
                        styles.bmDot,
                        { backgroundColor: theme.accent },
                    ]}/>)}
                </Pressable>);
        })}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>);
};
const LegendDot = ({ color, label, text, }) => (<View style={styles.legendItem}>
    <View style={[styles.legendCircle, { backgroundColor: color }]}/>
    <Text style={[styles.legendLabel, { color: text }]}>{label}</Text>
  </View>);
const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        justifyContent: 'flex-end',
    },
    sheet: {
        maxHeight: '75%',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 18,
        paddingBottom: 28,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    title: {
        fontSize: 17,
        fontWeight: '800',
    },
    closeBtn: {
        padding: 6,
    },
    legendRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 14,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    legendCircle: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    legendLabel: {
        fontSize: 12,
        fontWeight: '600',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        paddingBottom: 16,
    },
    cell: {
        width: 44,
        height: 44,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cellText: {
        fontSize: 13,
        fontWeight: '700',
    },
    dot: {
        position: 'absolute',
        top: 4,
        right: 4,
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    bmDot: {
        position: 'absolute',
        bottom: 4,
        right: 4,
        width: 6,
        height: 6,
        borderRadius: 3,
    },
});
