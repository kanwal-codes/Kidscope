import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenShell } from '../components/ScreenShell';
import { PrimaryButton } from '../components/PrimaryButton';
import { useKidScope } from '../context/KidScopeContext';
import {
  useAddPointsMutation,
  useRecordQuizCompletionMutation,
} from '../hooks/useKidScopeQueries';
import { colors, radius, spacing, typography } from '../theme';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Quiz'>;

export function QuizScreen({ navigation, route }: Props) {
  const { quizzes, child, setChild } = useKidScope();
  const addPoints = useAddPointsMutation(child?.id);
  const recordQuiz = useRecordQuizCompletionMutation(child?.id);
  const quiz = quizzes.find((q) => q.id === route.params.quizId);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [totalPoints, setTotalPoints] = useState(child?.points ?? 0);
  const alreadyCompleted = child?.completedQuizIds?.includes(quiz?.id ?? '') ?? false;

  if (!quiz || !child) {
    return (
      <ScreenShell>
        <Text>Quiz not found</Text>
      </ScreenShell>
    );
  }

  const question = quiz.questions[questionIndex];
  const labels = ['A', 'B', 'C', 'D'];

  const handleSelect = (index: number) => {
    setSelected(index);
    if (index === question.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = async () => {
    if (questionIndex < quiz.questions.length - 1) {
      setQuestionIndex((i) => i + 1);
      setSelected(null);
      return;
    }
    const earned = alreadyCompleted
      ? 0
      : Math.round((score / quiz.questions.length) * quiz.pointsReward);
    let newPoints = child.points;
    if (earned > 0) {
      newPoints = await addPoints.mutateAsync(earned);
    }
    const updated = await recordQuiz.mutateAsync(quiz.id);
    const completedQuizIds = updated?.completedQuizIds ?? [
      ...(child.completedQuizIds ?? []),
      quiz.id,
    ];
    setChild({ ...child, points: newPoints, completedQuizIds });
    setTotalPoints(newPoints);
    setPointsEarned(earned);
    setFinished(true);
  };

  if (finished) {
    return (
      <ScreenShell>
        <View style={styles.doneCard}>
          <Text style={styles.doneEmoji}>🎉</Text>
          <Text style={styles.doneTitle}>Great job, {child.name}!</Text>
          <Text style={styles.doneSub}>
            {pointsEarned > 0
              ? `You earned +${pointsEarned} points!`
              : alreadyCompleted
                ? 'You already completed this quiz.'
                : 'Quiz complete!'}
          </Text>
          <View style={styles.donePoints}>
            <Text style={styles.donePointsLabel}>Total points</Text>
            <Text style={styles.donePointsValue}>{totalPoints}</Text>
          </View>
        </View>
        <PrimaryButton label="Back to Home" onPress={() => navigation.goBack()} />
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <Pressable onPress={() => navigation.goBack()} style={styles.close}>
        <Ionicons name="close" size={22} color={colors.text} />
      </Pressable>
      <View style={styles.progressHeader}>
        <Text style={styles.quizTitle}>{quiz.title}</Text>
        <Text style={styles.progressText}>
          {questionIndex + 1}/{quiz.questions.length}
        </Text>
      </View>
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${((questionIndex + 1) / quiz.questions.length) * 100}%` },
          ]}
        />
      </View>

      {question.illustration ? (
        <Image source={{ uri: question.illustration }} style={styles.illustration} />
      ) : null}

      <Text style={styles.question}>{question.question}</Text>

      {question.options.map((option, index) => {
        const isSelected = selected === index;
        const isCorrect = index === question.correctIndex;
        const showResult = selected !== null;

        return (
          <Pressable
            key={option}
            onPress={() => selected === null && handleSelect(index)}
            style={[
              styles.option,
              isSelected && styles.optionSelected,
              showResult && isCorrect && styles.optionCorrect,
            ]}
          >
            <View style={styles.optionBadge}>
              <Text style={styles.optionLetter}>{labels[index]}</Text>
            </View>
            <Text style={styles.optionText}>{option}</Text>
            {showResult && isCorrect ? (
              <Ionicons name="checkmark-circle" size={22} color={colors.success} />
            ) : null}
          </Pressable>
        );
      })}

      {selected !== null ? (
        <PrimaryButton
          label={questionIndex < quiz.questions.length - 1 ? 'Next' : 'Finish'}
          onPress={handleNext}
          loading={addPoints.isPending}
          style={styles.next}
        />
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  close: { alignSelf: 'flex-start', padding: 8 },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  quizTitle: { ...typography.subheading },
  progressText: { ...typography.caption, color: colors.textMuted },
  progressBar: {
    height: 12,
    backgroundColor: colors.border,
    borderRadius: 6,
    marginVertical: spacing.md,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: colors.primary },
  illustration: {
    width: '100%',
    height: 200,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
  },
  question: { ...typography.heading, fontSize: 20, marginBottom: spacing.lg, lineHeight: 28 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  optionSelected: { borderColor: colors.primary },
  optionCorrect: { borderColor: colors.successBg, backgroundColor: colors.successBgMuted },
  optionBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetter: { fontWeight: '700' },
  optionText: { ...typography.body, flex: 1 },
  next: { marginTop: spacing.lg },
  doneCard: {
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginTop: 60,
    marginBottom: spacing.lg,
  },
  doneEmoji: { fontSize: 56, marginBottom: spacing.md },
  doneTitle: { ...typography.title, textAlign: 'center', color: colors.text },
  doneSub: {
    ...typography.body,
    textAlign: 'center',
    color: colors.textMuted,
    marginTop: 8,
    marginBottom: spacing.md,
  },
  donePoints: {
    backgroundColor: colors.successBg,
    borderRadius: radius.full,
    paddingHorizontal: 20,
    paddingVertical: 8,
    alignItems: 'center',
  },
  donePointsLabel: { ...typography.small, color: colors.success },
  donePointsValue: { fontSize: 28, fontWeight: '800', color: colors.success },
});
