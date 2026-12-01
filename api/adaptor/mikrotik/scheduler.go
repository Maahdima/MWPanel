package mikrotik

import (
	"context"

	"go.uber.org/zap"

	"github.com/maahdima/mwp/api/common"
)

type Scheduler struct {
	ID        string  `json:".id,omitempty"`
	Disabled  string  `json:"disabled,omitempty"`
	Comment   *string `json:"comment,omitempty"`
	Name      string  `json:"name,omitempty"`
	StartDate *string `json:"start-date,omitempty"`
	StartTime *string `json:"start-time,omitempty"`
	Interval  *string `json:"interval,omitempty"`
	Policy    *string `json:"policy,omitempty"`
	OnEvent   *string `json:"on-event,omitempty"`
}

func (a *Adaptor) FetchSchedulers(c context.Context) ([]Scheduler, error) {
	var schedulers []Scheduler

	httpClient := a.mwpClient.GetClient(nil)
	if err := httpClient.Get(c, common.SchedulerPath, &schedulers); err != nil {
		a.logger.Error("failed to get schedulers", zap.Error(err))
		return nil, err
	}

	return schedulers, nil
}

func (a *Adaptor) CreateScheduler(c context.Context, scheduler Scheduler) (*Scheduler, error) {
	var createdScheduler Scheduler

	httpClient := a.mwpClient.GetClient(nil)

	err := httpClient.Put(
		c,
		common.SchedulerPath,
		scheduler,
		&createdScheduler,
	)
	if err != nil {
		return nil, err
	}

	return &createdScheduler, nil
}

func (a *Adaptor) UpdateScheduler(c context.Context, schedulerID string, scheduler Scheduler) (*Scheduler, error) {
	var updatedScheduler Scheduler

	httpClient := a.mwpClient.GetClient(nil)

	err := httpClient.Patch(
		c,
		common.SchedulerPath+"/"+schedulerID,
		scheduler,
		&updatedScheduler,
	)
	if err != nil {
		return nil, err
	}

	return &updatedScheduler, nil
}

func (a *Adaptor) DeleteScheduler(c context.Context, schedulerID string) error {
	httpClient := a.mwpClient.GetClient(nil)

	err := httpClient.Delete(
		c,
		common.SchedulerPath+"/"+schedulerID,
		nil,
	)
	if err != nil {
		return err
	}

	return nil
}
